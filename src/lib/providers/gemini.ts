import type { GenerateDroneShowInput, GenerateDroneShowResult, ImageProvider } from "./types";

/**
 * PRIMARY provider — Google Gemini 2.5 Flash Image ("Nano Banana").
 * Verified API: POST
 *   https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent
 * with API key as ?key= or x-goog-api-key header, body:
 *   { contents: [{ parts: [{ text }, { inlineData: { mimeType, data } }] }],
 *     generationConfig: { responseModalities: ["Text","Image"],
 *                         imageConfig: { aspectRatio: "16:9" } } }
 * Accepts up to 3 reference images. Returns candidates[0].content.parts[]
 * with an inlineData part holding base64 image bytes.
 * Env: GEMINI_API_KEY (required), GEMINI_IMAGE_MODEL (optional, default
 * gemini-2.5-flash-image; gemini-3-pro-image-preview for higher quality).
 */
export class GeminiProvider implements ImageProvider {
  readonly name = "gemini";
  private model: string;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY ?? "";
    this.model = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
    if (!this.apiKey) throw new Error("GEMINI_API_KEY is not set. Add it to .env.local — see .env.example.");
  }

  async generateDroneShow(input: GenerateDroneShowInput): Promise<GenerateDroneShowResult> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
      signal: input.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: input.prompt },
              { inlineData: { mimeType: input.mimeType, data: input.photoBuffer.toString("base64") } },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["Text", "Image"],
          imageConfig: { aspectRatio: input.aspectRatio ?? "16:9" },
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 400) throw new Error(`Gemini rejected the request (400). ${summarise(text)} Check the photo and try again.`);
      if (res.status === 401 || res.status === 403) throw new Error("Gemini API key is invalid or lacks access (401/403). Check GEMINI_API_KEY.");
      if (res.status === 429) throw new Error("Gemini is rate-limited right now (429). Please wait a minute and try again.");
      throw new Error(`Gemini image generation failed (${res.status}). ${summarise(text)}`);
    }

    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
    };
    const parts = json.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find((p) => p.inlineData?.data);
    if (!imagePart?.inlineData?.data) {
      throw new Error("Gemini returned no image. It may have refused the photo — try a different, clearly-lit portrait.");
    }
    return {
      image: Buffer.from(imagePart.inlineData.data, "base64"),
      mimeType: imagePart.inlineData.mimeType ?? "image/png",
      provider: "gemini",
      model: this.model,
    };
  }
}

function summarise(text: string): string {
  try {
    const j = JSON.parse(text) as { error?: { message?: string } };
    if (j.error?.message) return j.error.message.slice(0, 300);
  } catch { /* not JSON */ }
  return text.slice(0, 300);
}
