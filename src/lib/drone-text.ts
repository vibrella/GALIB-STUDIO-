import sharp from "sharp";
import { colorHex, type DroneColorId } from "./constants";

/**
 * Drone-dot text compositing — the honesty fix for unreliable model text.
 *
 * Image models frequently misspell names, so Galib Studio never trusts the
 * model with the user's exact spelling. After the AI returns the portrait,
 * this module renders the exact display name as glowing drone dots and
 * composites it onto the lower third of the artwork.
 *
 * How it works:
 *  1. Render the name to a large SVG <text> element (bold, letter-spaced).
 *  2. Rasterise it to a binary mask with sharp.
 *  3. Sample points on a jittered grid inside the mask — each surviving
 *     point becomes one "drone": a small glowing disc.
 *  4. Draw all drone discs to a transparent overlay (with a blurred copy
 *     underneath for bloom), then composite over the AI image.
 *  5. For rainbow, colour is interpolated across the name's width.
 *
 * If formation is "name-only", the composited name IS the main subject, so
 * it is drawn larger and centred. Otherwise it sits in the lower third,
 * leaving the portrait untouched.
 */

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function rainbowColor(t: number): string {
  // t in [0,1] across the name width -> HSL rainbow.
  const h = Math.round(t * 300);
  return `hsl(${h}, 90%, 65%)`;
}

type Dot = { x: number; y: number; r: number; color: string; alpha: number };

export async function compositeDroneText(
  image: Buffer,
  displayName: string,
  opts: { color: DroneColorId; formation: string }
): Promise<Buffer> {
  const meta = await sharp(image).metadata();
  const W = meta.width ?? 1536;
  const H = meta.height ?? 1024;
  const nameOnly = opts.formation === "name-only";

  // --- 1. Layout ---------------------------------------------------------
  const fontSize = nameOnly
    ? Math.round(Math.min(W * 0.16, (W * 0.88) / Math.max(displayName.length, 1) * 1.4))
    : Math.round(Math.min(W * 0.085, (W * 0.82) / Math.max(displayName.length, 1) * 1.4));
  const bandH = Math.round(fontSize * 1.9);
  const bandY = nameOnly ? Math.round(H * 0.5 - bandH / 2) : Math.round(H * 0.82 - bandH / 2);
  const bandW = W;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${bandW}" height="${bandH}">
    <rect width="100%" height="100%" fill="black"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle"
      font-family="Arial, Helvetica, sans-serif" font-weight="900"
      font-size="${fontSize}" letter-spacing="${Math.round(fontSize * 0.12)}"
      fill="white">${escapeXml(displayName)}</text>
  </svg>`;

  // --- 2. Mask -----------------------------------------------------------
  const mask = await sharp(Buffer.from(svg)).raw().toBuffer({ resolveWithObject: true });
  const mw = mask.info.width;
  const mh = mask.info.height;
  const px = mask.data; // greyscale-ish RGB(A); white text on black

  // --- 3. Sample drone points -------------------------------------------
  const spacing = Math.max(7, Math.round(fontSize / 13));
  const dots: Dot[] = [];
  const baseColor = colorHex(opts.color);
  for (let y = 0; y < mh; y += spacing) {
    for (let x = 0; x < mw; x += spacing) {
      const idx = (y * mw + x) * mask.info.channels;
      if (px[idx] < 110) continue; // outside a letter
      // Jitter so the grid does not look mechanical.
      const jx = x + (Math.random() - 0.5) * spacing * 0.5;
      const jy = y + (Math.random() - 0.5) * spacing * 0.5;
      const edge = px[idx] < 200 ? 0.75 : 1; // slightly dimmer near edges
      dots.push({
        x: jx,
        y: bandY + jy,
        r: spacing * 0.28 + Math.random() * spacing * 0.1,
        color: opts.color === "rainbow" ? rainbowColor(jx / mw) : baseColor,
        alpha: edge,
      });
    }
  }
  if (dots.length === 0) return image; // nothing to composite; return original

  // --- 4. Overlay: glow layer + core dots -------------------------------
  const dotsSvg = (blur: boolean, scale: number, opacity: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
    dots
      .map(
        (d) =>
          `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${(d.r * scale).toFixed(1)}" fill="${d.color}" fill-opacity="${(d.alpha * opacity).toFixed(2)}"/>`
      )
      .join("") +
    `</svg>`;

  const glow = await sharp(Buffer.from(dotsSvg(true, 2.6, 0.45)))
    .blur(6)
    .png()
    .toBuffer();
  const core = await sharp(Buffer.from(dotsSvg(false, 1, 1))).png().toBuffer();

  // For name-only, dim the centre of the AI image slightly so the name reads
  // cleanly even if the model painted its own (possibly wrong) text there.
  const layers: sharp.OverlayOptions[] = [];
  if (nameOnly) {
    const veil = await sharp({
      create: { width: W, height: Math.round(H * 0.52), channels: 4, background: { r: 4, g: 6, b: 18, alpha: 0.55 } },
    })
      .png()
      .toBuffer();
    layers.push({ input: veil, top: Math.round(H * 0.24), left: 0 });
  }
  layers.push({ input: glow, top: 0, left: 0 });
  layers.push({ input: core, top: 0, left: 0 });

  return sharp(image).composite(layers).png().toBuffer();
}
