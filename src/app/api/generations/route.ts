import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase, createServiceSupabase, isSupabaseConfigured } from "@/lib/supabase/server";

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * GET /api/generations — list the signed-in user's own creations.
 * Requires Supabase Auth; RLS additionally restricts rows to the owner.
 * Returns { creations: [...] } or a clear error when Supabase/auth is missing.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ creations: [], note: "Supabase is not configured. Guest creations are stored in this browser only — see My Creations." });
  }
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return err("Please sign in to view your creations.", 401);
  const { data, error } = await supabase
    .from("generations")
    .select("id, display_name, drone_color, background, formation, style, generation_status, generated_image_url, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return err(`Could not load your creations: ${error.message}`, 500);
  return NextResponse.json({ creations: data ?? [] });
}

/**
 * DELETE /api/generations?id=<uuid> — delete one of the user's own creations.
 * Deletes the DB row and the stored generated image (best effort).
 */
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return err("Missing generation id (?id=).");
  if (!isSupabaseConfigured()) return err("Supabase is not configured.", 503);
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return err("Please sign in to delete a creation.", 401);

  // Verify ownership before deleting (RLS is the backstop, this is the check).
  const { data: row, error: fetchErr } = await supabase
    .from("generations").select("id").eq("id", id).eq("user_id", user.id).single();
  if (fetchErr || !row) return err("Creation not found, or it is not yours.", 404);

  const svc = createServiceSupabase();
  await svc.storage.from("generated").remove([`${id}/result.png`]).catch(() => null);
  await svc.storage.from("originals").remove([`${id}/photo`]).catch(() => null);
  const { error } = await svc.from("generations").delete().eq("id", id).eq("user_id", user.id);
  if (error) return err(`Could not delete: ${error.message}`, 500);
  return NextResponse.json({ ok: true, id });
}
