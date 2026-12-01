import type { GenerateDroneShowInput, GenerateDroneShowResult, ImageProvider } from "./types";

/**
 * FALLBACK provider — OpenAI gpt-image-1 image edits.
 * Verified API: POST https://api.openai.com/v1/images/edits
 * multipart/form-data: image (file), prompt, model=gpt-image-1,
 * size=1536x1024, quality=high, input_fidelity=high.
 * Returns { data: [{ b64_json }] }.
 *
 * IMPORTANT: gpt-image-1 edits require an OpenAI organisation with
 * verified-organisation access. Without it the API returns 403 even with a
 * valid key. If you see that error, stay on the Gemini provider.
 * Env: OPENAI_API_KEY (required for this provider).
 */
export class OpenAIProvider implements ImageProvider {
  readonly name = "openai";
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY ?? "";
    if (!this.apiKey) throw new Error("OPENAI_API_KEY is not set. Add it to .env.local — see .env.example.");
  }

  async generateDroneShow(input: GenerateDroneShowInput): Promise<GenerateDroneShowResult> {
    const ext = input.mimeType === "image/png" ? "png" : input.mimeType === "image/webp" ? "webp" : "jpg";
    const form = new FormData();
    form.append("image", new Blob([new Uint8Array(input.photoBuffer)], { type: input.mimeType }), `photo.${ext}`);
    form.append("prompt", input.prompt);
    form.append("model", "gpt-image-1");
    form.append("size", "1536x1024");
    form.append("quality", "high");
    form.append("input_fidelity", "high");

    const res = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}` },
      signal: input.signal,
      body: form,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 401) throw new Error("OpenAI API key is invalid (401). Check OPENAI_API_KEY.");
      if (res.status === 403) throw new Error("OpenAI refused this request (403). gpt-image-1 edits need a verified organisation — see README. Try the Gemini provider instead.");
      if (res.status === 429) throw new Error("OpenAI is rate-limited right now (429). Please wait and try again.");
      throw new Error(`OpenAI image generation failed (${res.status}). ${text.slice(0, 300)}`);
    }

    const json = (await res.json()) as { data?: { b64_json?: string }[] };
    const b64 = json.data?.[0]?.b64_json;
    if (!b64) throw new Error("OpenAI returned no image. Try a different photo.");
    return { image: Buffer.from(b64, "base64"), mimeType: "image/png", provider: "openai", model: "gpt-image-1" };
  }
}
