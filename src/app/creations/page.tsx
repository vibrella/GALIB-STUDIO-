"use client";
import { useCallback, useEffect, useState } from "react";
import CreationsGrid, { type Creation } from "@/components/CreationsGrid";
import EmptyState from "@/components/EmptyState";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type GuestCreation = { id: string; imageUrl: string; displayName: string; createdAt: string };

function guestToCreation(g: GuestCreation): Creation {
  return {
    id: g.id, display_name: g.displayName, drone_color: "—", background: "—",
    formation: "Guest creation", style: "—", generation_status: "completed",
    generated_image_url: g.imageUrl, created_at: g.createdAt,
  };
}

export default function CreationsPage() {
  const [creations, setCreations] = useState<Creation[]>([]);
  const [guestCreations, setGuestCreations] = useState<Creation[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    // Guest creations (this browser only) — always shown, clearly labelled.
    try {
      const raw = JSON.parse(localStorage.getItem("galib-studio-guest-creations") ?? "[]") as GuestCreation[];
      setGuestCreations(raw.map(guestToCreation));
    } catch { setGuestCreations([]); }

    if (!isSupabaseConfigured()) { setLoading(false); return; }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    setSignedIn(!!user);
    if (!user) { setLoading(false); return; }
    try {
      const res = await fetch("/api/generations");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not load creations.");
      setCreations(data.creations ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load creations.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: string) {
    // Guest (local) creation?
    if (guestCreations.some((c) => c.id === id)) {
      const remaining = guestCreations.filter((c) => c.id !== id);
      setGuestCreations(remaining);
      try {
        localStorage.setItem("galib-studio-guest-creations", JSON.stringify(remaining.map((c) => ({ id: c.id, imageUrl: c.generated_image_url, displayName: c.display_name, createdAt: c.created_at }))));
      } catch { /* ignore */ }
      return;
    }
    const res = await fetch(`/api/generations?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Delete failed.");
    setCreations((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-paper sm:text-4xl">My Creations</h1>
      <p className="mt-2 max-w-2xl text-muted2">
        {signedIn
          ? "Your saved drone shows, stored in your account. Download or delete any of them."
          : "Sign in to save creations to your account. Creations made as a guest are kept in this browser only (below) and do not sync."}
      </p>

      {loading ? (
        <p className="mt-10 text-muted2" role="status">Loading your creations…</p>
      ) : (
        <>
          {error && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">{error}</p>}

          {creations.length > 0 && (
            <section className="mt-10" aria-label="Saved to your account">
              <h2 className="font-display text-xl font-semibold text-paper">Saved to your account</h2>
              <div className="mt-5"><CreationsGrid creations={creations} onDelete={handleDelete} /></div>
            </section>
          )}

          {guestCreations.length > 0 && (
            <section className="mt-10" aria-label="Guest creations in this browser">
              <h2 className="font-display text-xl font-semibold text-paper">Guest creations — this browser only</h2>
              <p className="mt-1 text-sm text-muted2">Made without signing in. They live in this browser&apos;s local storage, not in your account. Sign in before generating to save future creations to your account.</p>
              <div className="mt-5"><CreationsGrid creations={guestCreations} onDelete={handleDelete} /></div>
            </section>
          )}

          {creations.length === 0 && guestCreations.length === 0 && (
            <div className="mt-10">
              <EmptyState
                title="No creations yet"
                body="You have not generated a drone show yet. Upload a photo, enter your name, and your first creation will appear here."
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
