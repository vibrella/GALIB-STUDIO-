export type FormationId =
  | "face-portrait"
  | "full-portrait"
  | "portrait-name"
  | "portrait-name-heart"
  | "name-only"
  | "face-initials";

export type DroneColorId =
  | "purple"
  | "electric-blue"
  | "golden"
  | "white"
  | "pink"
  | "red"
  | "emerald"
  | "rainbow";

export type BackgroundId =
  | "midnight-sky"
  | "city-skyline"
  | "beach"
  | "mountains"
  | "stadium"
  | "fireworks-night";

export type VisualStyleId = "ultra-realistic" | "cinematic" | "luxury" | "futuristic";

export const FORMATIONS: { id: FormationId; label: string; description: string }[] = [
  { id: "face-portrait", label: "Face Portrait", description: "Your face recreated in glowing drones, filling the sky." },
  { id: "full-portrait", label: "Full Portrait", description: "Head and shoulders portrait formed by thousands of drones." },
  { id: "portrait-name", label: "Portrait + Name", description: "Your portrait above your name, both written in drones." },
  { id: "portrait-name-heart", label: "Portrait + Name + Heart", description: "Portrait, name, and a glowing drone heart beneath." },
  { id: "name-only", label: "Name Only", description: "Just your name, huge and luminous in the night sky." },
  { id: "face-initials", label: "Face + Initials", description: "Your face with your initials glowing beside it." },
];

export const DRONE_COLORS: { id: DroneColorId; label: string; hex: string; hex2?: string }[] = [
  { id: "purple", label: "Purple", hex: "#A78BFA" },
  { id: "electric-blue", label: "Electric Blue", hex: "#70D8F5" },
  { id: "golden", label: "Golden", hex: "#F5C451" },
  { id: "white", label: "White", hex: "#F7F8FF" },
  { id: "pink", label: "Pink", hex: "#F472B6" },
  { id: "red", label: "Red", hex: "#EF4444" },
  { id: "emerald", label: "Emerald Green", hex: "#34D399" },
  { id: "rainbow", label: "Rainbow", hex: "#A78BFA", hex2: "#70D8F5" },
];

export const BACKGROUNDS: { id: BackgroundId; label: string; description: string }[] = [
  { id: "midnight-sky", label: "Midnight Sky", description: "Deep dark sky, stars, pure focus on the drones." },
  { id: "city-skyline", label: "City Skyline", description: "Glowing city lights far below the show." },
  { id: "beach", label: "Beach", description: "Moonlit sea and sand beneath the night sky." },
  { id: "mountains", label: "Mountains", description: "Dark mountain silhouettes under the drone sky." },
  { id: "stadium", label: "Stadium", description: "A packed stadium crowd watching from below." },
  { id: "fireworks-night", label: "Fireworks Night", description: "Fireworks bursting beside the drone formation." },
];

export const VISUAL_STYLES: { id: VisualStyleId; label: string; description: string }[] = [
  { id: "ultra-realistic", label: "Ultra Realistic", description: "Looks like a real photo from a high-end camera." },
  { id: "cinematic", label: "Cinematic", description: "Film-like colour, depth and atmosphere." },
  { id: "luxury", label: "Luxury", description: "Rich, elegant, premium magazine finish." },
  { id: "futuristic", label: "Futuristic", description: "Sleek neon sci-fi glow and clean geometry." },
];

export const MAX_NAME_LENGTH = 20;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const FAQS = [
  {
    q: "Is the drone show real?",
    a: "No — Galib Studio creates a realistic AI-generated image that looks like a real aerial drone light show photographed at night. No physical drones fly. The image is artwork inspired by real drone shows.",
  },
  {
    q: "Will my face look like me?",
    a: "The AI uses your uploaded photo as a visual reference and tries to preserve your recognizable facial features. Results vary by photo quality — a clear, well-lit, front-facing photo works best. Your exact name is always rendered accurately by our drone-dot compositing step, never left to the image model alone.",
  },
  {
    q: "Do I need an account to try it?",
    a: "No. You can generate as a guest. If you sign in, your creations are saved to your account so you can find, download, and delete them later.",
  },
  {
    q: "What happens to my photo?",
    a: "Your uploaded photo is sent to the configured AI image provider only to generate your artwork, and stored securely so you can re-download your result. See the Privacy Policy for full details, including how to request deletion.",
  },
  {
    q: "Why might my name look wrong in the AI image?",
    a: "Image models often misspell text. That is why Galib Studio does not trust the model with your name: after generation we composite your exact spelling as glowing drone dots onto the artwork. If you ever see a misspelling, it is a bug — please tell us.",
  },
  {
    q: "Can I use my image commercially?",
    a: "Images you generate from your own photo are yours to share and use personally. Check the Terms and Conditions for commercial use, and do not upload photos of other people without their permission.",
  },
  {
    q: "How long does generation take?",
    a: "Usually 20–90 seconds depending on the AI provider. If it takes longer than 2 minutes the request times out safely and you can try again — you are never charged or shown a fake result.",
  },
  {
    q: "What photo works best?",
    a: "A clear, front-facing portrait with good light, no sunglasses, and a plain background. JPG, JPEG, PNG or WEBP up to 10 MB.",
  },
];

export const EXAMPLES: { name: string; formation: string; color: string; bg: string; hue: string; image?: string }[] = [
  { name: "GALIB", formation: "Portrait + Name", color: "#A78BFA", bg: "City Skyline", hue: "from-violet-500/60 via-fuchsia-400/30 to-sky-400/40", image: "/examples/hero-galib.jpg" },
  { name: "AYESHA", formation: "Name Only", color: "#F5C451", bg: "Beach", hue: "from-amber-400/60 via-yellow-300/30 to-orange-500/40", image: "/examples/ayesha-golden.jpg" },
  { name: "RIMA", formation: "Portrait + Name + Heart", color: "#F472B6", bg: "Mountains", hue: "from-pink-500/60 via-rose-400/30 to-violet-400/40", image: "/examples/rima-heart.jpg" },
  { name: "TANJIL", formation: "Face Portrait", color: "#70D8F5", bg: "Beach", hue: "from-sky-400/60 via-cyan-300/30 to-blue-500/40" },
  { name: "NUSRA", formation: "Name Only", color: "#F5C451", bg: "Fireworks Night", hue: "from-amber-400/60 via-yellow-300/30 to-orange-500/40" },
  { name: "RAFI", formation: "Face + Initials", color: "#34D399", bg: "Mountains", hue: "from-emerald-400/60 via-teal-300/30 to-sky-400/40" },
];

export function colorHex(id: DroneColorId): string {
  return DRONE_COLORS.find((c) => c.id === id)?.hex ?? "#A78BFA";
}

export function colorLabel(id: string): string {
  return DRONE_COLORS.find((c) => c.id === id)?.label ?? id;
}
