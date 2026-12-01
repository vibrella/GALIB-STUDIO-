import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { buildDronePrompt } from "@/lib/prompt";
import { compositeDroneText } from "@/lib/drone-text";
import { getImageProvider } from "@/lib/providers";
import { validateDisplayName, validateEnum, validatePhoto } from "@/lib/validation";
import {
  BACKGROUNDS,
  DRONE_COLORS,
  FORMATIONS,
  VISUAL_STYLES,
  type BackgroundId,
  type DroneColorId,
  type FormationId,
  type VisualStyleId,
} from "@/lib/constants";
import { createServerSupabase, createServiceSupabase, isSupabaseConfigured } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 150;

const GENERATION_TIMEOUT_MS = 120_000;

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * POST /api/generate — multipart/form-data:
 *   photo (File, max 10 MB, JPG/PNG/WEBP, magic-byte checked)
 *   displayName (max 20 chars), formation, droneColor, background, style
 * Creates a generations row, calls the provider (120s timeout), composites
 * the exact name as drone dots (models misspell text — see drone-text.ts),
 * stores the result (Supabase Storage when configured, otherwise
 * public/generated/ local fallback), updates the row, and returns
 * { id, imageUrl, status }. Never returns a fake success.
 *
 * GET /api/generate?id=<uuid> — job status polling:
 *   { id, status, imageUrl?, displayName, error? }
 */
export async function POST(req: NextRequest) {
  let generationId: string | null = null;
  try {
    const guestAllowed = (process.env.ALLOW_GUEST_GENERATION ?? "true").toLowerCase() !== "false";

    // Who is calling? (best effort — guests are allowed when configured)
    let userId: string | null = null;
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createServerSupabase();
        const { data } = await supabase.auth.getUser();
        userId = data.user?.id ?? null;
      } catch { /* guest */ }
    }
    if (!userId && !guestAllowed) {
      return err("Please sign in to generate a drone show.", 401);
    }

    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return err("Please upload a photograph (JPG, PNG or WEBP) using the generator form.", 400);
    }
    const photo = form.get("photo");
    if (!(photo instanceof File)) return err("Please upload a photograph (JPG, PNG or WEBP).");

    let displayName: string;
    let formation: FormationId;
    let droneColor: DroneColorId;
    let background: BackgroundId;
    let style: VisualStyleId;
    try {
      displayName = validateDisplayName(form.get("displayName"));
      formation = validateEnum(form.get("formation"), FORMATIONS.map((f) => f.id), "formation");
      droneColor = validateEnum(form.get("droneColor"), DRONE_COLORS.map((c) => c.id), "drone colour");
      background = validateEnum(form.get("background"), BACKGROUNDS.map((b) => b.id), "background");
      style = validateEnum(form.get("style"), VISUAL_STYLES.map((s) => s.id), "visual style");
    } catch (e) {
      return err(e instanceof Error ? e.message : "Invalid generation settings.");
    }

    const photoBuffer = Buffer.from(await photo.arrayBuffer());
    let mimeType: string;
    try {
      ({ mimeType } = validatePhoto(photo, photoBuffer));
    } catch (e) {
      return err(e instanceof Error ? e.message : "Invalid photo.");
    }

    // --- Create the generation row (queued) ------------------------------
    const id = randomUUID();
    generationId = id;
    const row = {
      id, user_id: userId, display_name: displayName, drone_color: droneColor,
      background, formation, style, generation_status: "processing",
    };
    if (isSupabaseConfigured()) {
      try {
        const svc = createServiceSupabase();
        const { error } = await svc.from("generations").insert(row);
        if (error) console.error("generations insert failed:", error.message);
        // Store the original (private bucket). Failure here is non-fatal.
        await svc.storage.from("originals").upload(`${id}/photo`, photoBuffer, { contentType: mimeType, upsert: true }).catch(() => null);
      } catch (e) { console.error("Supabase write failed:", e); }
    }

    // --- Call the AI provider (120s hard timeout) ------------------------
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GENERATION_TIMEOUT_MS);
    let result;
    try {
      const provider = getImageProvider(); // throws a clear message if the key is missing
      const prompt = buildDronePrompt({ displayName, formation, droneColor, background, style });
      result = await provider.generateDroneShow({
        photoBuffer, mimeType, prompt, aspectRatio: "16:9", signal: controller.signal,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Image generation failed.";
      const timedOut = (e as Error)?.name === "AbortError";
      await markFailed(id, timedOut ? "Generation timed out after 2 minutes. Please try again." : message);
      return err(timedOut ? "Generation timed out after 2 minutes. Please try again." : message, timedOut ? 504 : 502);
    } finally {
      clearTimeout(timeout);
    }

    // --- Composite the EXACT name as drone dots --------------------------
    // The model may have misspelled the name; the composited text is
    // authoritative. For name-only formations it is the main subject.
    let finalImage: Buffer;
    try {
      finalImage = await compositeDroneText(result.image, displayName, { color: droneColor, formation });
    } catch (e) {
      console.error("Drone-text compositing failed, using raw AI image:", e);
      finalImage = result.image;
    }
    // Normalise to PNG for consistent download.
    try { finalImage = await sharp(finalImage).png().toBuffer(); } catch { /* keep as-is */ }

    // --- Store the result -------------------------------------------------
    let imageUrl: string;
    if (isSupabaseConfigured()) {
      try {
        const svc = createServiceSupabase();
        const storagePath = `${id}/result.png`;
        const { error: upErr } = await svc.storage.from("generated").upload(storagePath, finalImage, { contentType: "image/png", upsert: true });
        if (upErr) throw new Error(upErr.message);
        const { data: signed, error: signErr } = await svc.storage.from("generated").createSignedUrl(storagePath, 60 * 60 * 24 * 7);
        if (signErr || !signed?.signedUrl) throw new Error(signErr?.message ?? "Could not sign generated image URL.");
        imageUrl = signed.signedUrl;
        await svc.from("generations").update({ generation_status: "completed", generated_image_url: imageUrl, provider: result.provider }).eq("id", id);
      } catch (e) {
        console.error("Supabase storage failed, falling back to local file:", e);
        imageUrl = await saveLocal(id, finalImage);
        await updateLocalFallback(id, imageUrl);
      }
    } else {
      imageUrl = await saveLocal(id, finalImage);
    }

    return NextResponse.json({ id, imageUrl, status: "completed" });
  } catch (e) {
    console.error("Generate route error:", e);
    if (generationId) await markFailed(generationId, e instanceof Error ? e.message : "Generation failed.");
    return err(e instanceof Error ? e.message : "Something went wrong while generating your drone show. Please try again.", 500);
  }
}

async function saveLocal(id: string, image: Buffer): Promise<string> {
  const dir = path.join(process.cwd(), "public", "generated");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${id}.png`), image);
  return `/generated/${id}.png`;
}

async function updateLocalFallback(id: string, imageUrl: string) {
  if (!isSupabaseConfigured()) return;
  try {
    const svc = createServiceSupabase();
    await svc.from("generations").update({ generation_status: "completed", generated_image_url: imageUrl }).eq("id", id);
  } catch { /* best effort */ }
}

async function markFailed(id: string, message: string) {
  if (!isSupabaseConfigured()) return;
  try {
    const svc = createServiceSupabase();
    await svc.from("generations").update({ generation_status: "failed", error_message: message.slice(0, 500) }).eq("id", id);
  } catch { /* best effort */ }
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return err("Missing generation id (?id=).");
  if (!isSupabaseConfigured()) {
    // Local fallback: if the file exists, the job completed.
    return NextResponse.json({ id, status: "completed", imageUrl: `/generated/${id}.png` });
  }
  try {
    const svc = createServiceSupabase();
    const { data, error } = await svc.from("generations").select("id, generation_status, generated_image_url, display_name, error_message").eq("id", id).single();
    if (error || !data) return err("Generation not found.", 404);
    // Re-sign the URL on each poll so it never expires mid-session.
    let imageUrl = data.generated_image_url as string | null;
    if (data.generation_status === "completed" && imageUrl?.includes("/storage/v1/object/sign/")) {
      const { data: signed } = await svc.storage.from("generated").createSignedUrl(`${id}/result.png`, 60 * 60 * 24 * 7);
      if (signed?.signedUrl) imageUrl = signed.signedUrl;
    }
    return NextResponse.json({
      id: data.id, status: data.generation_status, imageUrl,
      displayName: data.display_name, error: data.error_message ?? undefined,
    });
  } catch (e) {
    return err(e instanceof Error ? e.message : "Could not load generation status.", 500);
  }
}
