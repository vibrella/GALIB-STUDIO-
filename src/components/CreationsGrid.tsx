"use client";
import { useState } from "react";
import Image from "next/image";
import { Download, Trash2 } from "lucide-react";

export type Creation = {
  id: string;
  display_name: string;
  drone_color: string;
  background: string;
  formation: string;
  style: string;
  generation_status: string;
  generated_image_url: string | null;
  created_at: string;
};

export default function CreationsGrid({ creations, onDelete }: { creations: Creation[]; onDelete: (id: string) => Promise<void> }) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this creation? This cannot be undone.")) return;
    setDeleting(id); setError(null);
    try { await onDelete(id); } catch (e) { setError(e instanceof Error ? e.message : "Delete failed."); } finally { setDeleting(null); }
  }

  return (
    <div>
      {error && <p className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">{error}</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {creations.map((c) => (
          <article key={c.id} className="overflow-hidden rounded-3xl border border-white/10 bg-panel">
            {c.generated_image_url ? (
              <Image src={c.generated_image_url} alt={`Drone show for ${c.display_name}`} width={768} height={512} className="h-48 w-full object-cover" unoptimized />
            ) : (
              <div className="flex h-48 items-center justify-center bg-panel2 text-sm text-muted2">{c.generation_status === "failed" ? "Generation failed" : "Processing…"}</div>
            )}
            <div className="p-5">
              <h3 className="font-display text-lg font-semibold text-paper">{c.display_name}</h3>
              <p className="mt-1 text-xs text-muted2">{c.formation} • {c.drone_color} • {c.background} • {c.style}</p>
              <p className="mt-1 text-xs text-muted2">{new Date(c.created_at).toLocaleString()} • {c.generation_status}</p>
              <div className="mt-4 flex gap-2">
                {c.generated_image_url && (
                  <a href={c.generated_image_url} download={`galib-studio-${c.display_name.toLowerCase()}.png`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-violet2 px-4 py-2 text-xs font-semibold text-ink hover:bg-sky2"><Download size={14} /> Download</a>
                )}
                <button onClick={() => handleDelete(c.id)} disabled={deleting === c.id} className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-50">
                  <Trash2 size={14} /> {deleting === c.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
