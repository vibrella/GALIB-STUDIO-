import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai";
import type { ImageProvider } from "./types";

export type { GenerateDroneShowInput, GenerateDroneShowResult, ImageProvider } from "./types";
export { GeminiProvider } from "./gemini";
export { OpenAIProvider } from "./openai";

/**
 * Provider abstraction — the route never talks to a vendor directly.
 * Selected by IMAGE_PROVIDER env: "gemini" (default) or "openai".
 * Swap providers by changing one env var; add a new provider by
 * implementing ImageProvider and registering it here.
 */
export function getImageProvider(): ImageProvider {
  const choice = (process.env.IMAGE_PROVIDER ?? "gemini").toLowerCase();
  if (choice === "openai") return new OpenAIProvider();
  if (choice === "gemini") return new GeminiProvider();
  throw new Error(`Unknown IMAGE_PROVIDER "${choice}". Use "gemini" or "openai".`);
}
