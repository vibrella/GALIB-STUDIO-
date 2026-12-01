import { ShieldCheck, Type, Palette, Clock, Download, UserCheck } from "lucide-react";

const FEATURES = [
  { icon: UserCheck, title: "Your face, recognisable", body: "The AI uses your photo as a reference and preserves your facial features in the drone portrait." },
  { icon: Type, title: "Exact-name guarantee", body: "Your name is rendered as glowing drone dots after generation — image models misspell text, so we never trust them with your spelling." },
  { icon: Palette, title: "8 colours, 6 skies, 4 styles", body: "Purple, electric blue, golden, pink and more — over midnight skies, city skylines, beaches and fireworks nights." },
  { icon: ShieldCheck, title: "Private by default", body: "Uploads and results live in private storage. Signed URLs only, and other users can never see your images." },
  { icon: Clock, title: "Honest progress", body: "Real staged messages while the AI works — no fake percentages, no fake success. If it fails, you get a clear error." },
  { icon: Download, title: "Download PNG or JPG", body: "High-resolution downloads, ready to share, print, or post — plus your saved creations when you sign in." },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="font-display text-3xl font-bold text-paper">Why Galib Studio</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <article key={f.title} className="rounded-3xl border border-white/10 bg-panel p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky2/15 text-sky2"><f.icon size={24} /></span>
            <h3 className="mt-4 font-display text-lg font-semibold text-paper">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted2">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
