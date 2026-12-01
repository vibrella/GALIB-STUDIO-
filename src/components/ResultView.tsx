"use client";
import { useState } from "react";
import Image from "next/image";
import { Download, RotateCcw, Pencil, Plus } from "lucide-react";

export default function ResultView({ imageUrl, displayName, onGenerateAgain, onEditSettings, onCreateAnother }: {
  imageUrl: string;
  displayName: string;
  onGenerateAgain: () => void;
  onEditSettings: () => void;
  onCreateAnother: () => void;
}) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function download(format: "png" | "jpg") {
    setDownloading(format); setError(null);
    try {
      const res = await fetch(imageUrl);
      if (!res.ok) throw new Error("Could not fetch the image for download.");
      const blob = await res.blob();
      let out: Blob = blob;
      if (format === "jpg") {
        // Convert via canvas so JPG is a real JPEG, not a renamed PNG.
        const url = URL.createObjectURL(blob);
        const img = new window.Image();
        await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("Could not load image.")); img.src = url; });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas is unavailable in this browser.");
        ctx.fillStyle = "#080B16"; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        out = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Conversion failed."))), "image/jpeg", 0.92));
        URL.revokeObjectURL(url);
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(out);
      a.download = `galib-studio-${displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${format}`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed. Right-click the image and choose Save image instead.");
    } finally { setDownloading(null); }
  }

  return (
    <div>
      <h2 className="text-center font-display text-3xl font-bold text-paper sm:text-4xl">Your Moment, Written in the Sky.</h2>
      <p className="mt-2 text-center text-muted2">“{displayName}” — generated from your photo. AI artwork inspired by a real drone show.</p>
      <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 shadow-glow">
        <Image src={imageUrl} alt={`Drone light show artwork spelling ${displayName}`} width={1536} height={1024} className="h-auto w-full" unoptimized />
      </div>
      {error && <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={() => download("png")} disabled={!!downloading} className="inline-flex items-center gap-2 rounded-full bg-violet2 px-6 py-3 text-sm font-semibold text-ink hover:bg-sky2 disabled:opacity-50">
          <Download size={16} /> {downloading === "png" ? "Preparing…" : "Download PNG"}
        </button>
        <button onClick={() => download("jpg")} disabled={!!downloading} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-paper hover:bg-white/5 disabled:opacity-50">
          <Download size={16} /> {downloading === "jpg" ? "Preparing…" : "Download JPG"}
        </button>
        <button onClick={onGenerateAgain} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-paper hover:bg-white/5"><RotateCcw size={16} /> Generate Again</button>
        <button onClick={onEditSettings} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-paper hover:bg-white/5"><Pencil size={16} /> Edit Settings</button>
        <button onClick={onCreateAnother} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-paper hover:bg-white/5"><Plus size={16} /> Create Another</button>
      </div>
    </div>
  );
}
