import type { BackgroundId, DroneColorId, FormationId, VisualStyleId } from "./constants";
import { BACKGROUNDS, DRONE_COLORS, FORMATIONS, VISUAL_STYLES } from "./constants";

export type GenerationInput = {
  displayName: string;
  formation: FormationId;
  droneColor: DroneColorId;
  background: BackgroundId;
  style: VisualStyleId;
};

const FORMATION_DIRECTION: Record<FormationId, string> = {
  "face-portrait":
    "Recreate ONLY the person's face as a large portrait made of thousands of individual illuminated drones, centred in the sky. No text.",
  "full-portrait":
    "Recreate the person's head-and-shoulders portrait as a large formation made of thousands of individual illuminated drones, centred in the sky. No text.",
  "portrait-name":
    "Recreate the person's recognizable face and head-and-shoulders portrait using thousands of individual illuminated drones in the upper two-thirds of the sky. Below the portrait, form the requested name using individual glowing drone lights, clearly readable.",
  "portrait-name-heart":
    "Recreate the person's recognizable face and head-and-shoulders portrait using thousands of individual illuminated drones in the upper half of the sky. Below it form the requested name in glowing drone lights, and below the name a heart shape made of glowing drones.",
  "name-only":
    "Do NOT recreate a portrait. Fill the sky with ONLY the requested name, formed by thousands of individual glowing drone lights, huge, centred and clearly readable.",
  "face-initials":
    "Recreate the person's face using thousands of individual illuminated drones on the left of the sky, and the person's initials (first letters of the name) in large glowing drone lights on the right.",
};

const BACKGROUND_DIRECTION: Record<BackgroundId, string> = {
  "midnight-sky": "a deep midnight sky full of faint stars, no ground visible except a very dark horizon",
  "city-skyline": "a glittering city skyline far below, with warm window lights and dark towers silhouetted against the night",
  "beach": "a moonlit beach at night, dark sea and pale sand far below the show",
  "mountains": "dark mountain silhouettes under a starry night sky",
  "stadium": "a packed stadium at night seen from above, crowd lights twinkling far below",
  "fireworks-night": "a night sky with distant fireworks bursting softly beside the drone formation, without obscuring it",
};

const STYLE_DIRECTION: Record<VisualStyleId, string> = {
  "ultra-realistic":
    "ultra-photorealistic, shot on a high-end full-frame camera, natural night exposure, realistic sensor noise, true-to-life light falloff",
  "cinematic":
    "cinematic film look, teal-and-warm colour grade, gentle anamorphic glow, shallow atmospheric haze, movie-poster composition",
  "luxury":
    "luxury editorial finish, rich deep blacks, refined golden-hour rim light, elegant and expensive, magazine-cover polish",
  "futuristic":
    "futuristic sci-fi finish, crisp neon glow, clean geometric drone grid, sleek high-tech atmosphere",
};

export function buildDronePrompt(input: GenerationInput): string {
  const formation = FORMATIONS.find((f) => f.id === input.formation);
  const color = DRONE_COLORS.find((c) => c.id === input.droneColor);
  const background = BACKGROUNDS.find((b) => b.id === input.background);
  const style = VISUAL_STYLES.find((s) => s.id === input.style);

  const colorText =
    input.droneColor === "rainbow"
      ? "a rainbow spectrum of drone colours (violet, blue, cyan, green, gold, pink, red) blended smoothly across the formation"
      : `${color?.label ?? input.droneColor} (${color?.hex ?? ""}) glowing drone lights, consistent across the whole formation`;

  // NOTE: the exact name is composited afterwards as drone dots (see
  // src/lib/drone-text.ts) because image models frequently misspell text.
  // The prompt still asks the model to place the name, so the composition
  // has a sensible layout — the composited text is the authoritative one.
  return [
    "Create an ultra-photorealistic aerial drone light show at night.",
    `Setting: ${BACKGROUND_DIRECTION[input.background]} (${background?.label ?? input.background}).`,
    `Formation: ${FORMATION_DIRECTION[input.formation]} (${formation?.label ?? input.formation}).`,
    `Requested name: "${input.displayName}". The name must be formed from separate luminous drone points, every letter clearly readable, correctly spelled.`,
    `Drone lights: ${colorText}.`,
    `Style: ${STYLE_DIRECTION[input.style]} (${style?.label ?? input.style}).`,
    "Recreate the uploaded person's recognizable facial appearance using thousands of individually illuminated drones suspended in the sky.",
    "Preserve the identity and recognizable facial features of the reference photograph as closely as possible. Do not invent a different person.",
    "Use realistic drone spacing, atmospheric depth, natural light bloom, cinematic night photography, and a spectacular large-scale aerial composition.",
    "The final image must look like a real professional drone show captured with a high-end camera.",
    "Avoid distorted faces, random letters, misspelled names, or extra text. No watermark, no logo, no caption, no border.",
  ].join(" ");
}
