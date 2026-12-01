import { ALLOWED_PHOTO_TYPES, MAX_NAME_LENGTH, MAX_PHOTO_BYTES } from "./constants";

export type ValidatedPhoto = { mimeType: string; buffer: Buffer };

const MAGIC: { mime: string; sig: number[] }[] = [
  { mime: "image/jpeg", sig: [0xff, 0xd8, 0xff] },
  { mime: "image/png", sig: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: "image/webp", sig: [0x52, 0x49, 0x46, 0x46] }, // RIFF....WEBP checked below
];

export function sniffMime(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  for (const m of MAGIC) {
    if (m.sig.every((b, i) => buffer[i] === b)) {
      if (m.mime === "image/webp") {
        if (buffer.toString("ascii", 8, 12) !== "WEBP") return null;
      }
      return m.mime;
    }
  }
  return null;
}

/** Server-side photo validation: declared type, size, and magic-byte sniffing. */
export function validatePhoto(file: File | Blob, buffer: Buffer): ValidatedPhoto {
  if (buffer.length === 0) throw new Error("The uploaded file is empty.");
  if (buffer.length > MAX_PHOTO_BYTES) {
    throw new Error(`Photo is too large. Maximum size is ${MAX_PHOTO_BYTES / 1024 / 1024} MB.`);
  }
  const sniffed = sniffMime(buffer);
  if (!sniffed) {
    throw new Error("That file is not a valid JPG, PNG or WEBP image. Please upload a real photo.");
  }
  if (file.type && file.type !== sniffed) {
    // Declared type disagrees with content — trust the bytes, but reject
    // anything outside the allow-list either way.
    if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
      throw new Error(`Unsupported file type “${file.type}”. Use JPG, JPEG, PNG or WEBP.`);
    }
  }
  if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(sniffed)) {
    throw new Error("Unsupported image format. Use JPG, JPEG, PNG or WEBP.");
  }
  return { mimeType: sniffed, buffer };
}

/** Name: max 20 chars, English letters, digits, space, hyphen, apostrophe. */
export function validateDisplayName(raw: unknown): string {
  if (typeof raw !== "string") throw new Error("Please enter a name or short message.");
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length === 0) throw new Error("Please enter a name or short message.");
  if (name.length > MAX_NAME_LENGTH) {
    throw new Error(`Name must be ${MAX_NAME_LENGTH} characters or fewer.`);
  }
  if (!/^[A-Za-z0-9 '\-]+$/.test(name)) {
    throw new Error("Name may only use English letters, numbers, spaces, hyphens and apostrophes.");
  }
  return name.toUpperCase();
}

export function validateEnum<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (typeof value !== "string" || !(allowed as readonly string[]).includes(value)) {
    throw new Error(`Please choose a valid ${label}.`);
  }
  return value as T;
}

export function isAllowedPhotoTypeClient(file: File): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Please upload a JPG, JPEG, PNG or WEBP photo.";
  }
  if (file.size > MAX_PHOTO_BYTES) return "Photo is too large — maximum 10 MB.";
  if (file.size === 0) return "That file is empty.";
  return null;
}
