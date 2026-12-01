import Link from "next/link";
import { EXAMPLES } from "@/lib/constants";

export default function ExampleGallery() {
  return (
    <section id="examples" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="font-display text-3xl font-bold text-paper">Example gallery</h2>
      <p className="mt-2 max-w-2xl text-muted2">Ideas to start from. Every example below is an illustration of a formation, colour and background you can pick in the generator — your own generation is made from your photo.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMPLES.map((ex) => (
          <Link key={ex.name} href={`/generator?name=${encodeURIComponent(ex.name)}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-panel transition hover:border-violet2/50">
            {ex.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ex.image} alt={`AI-generated drone show example spelling ${ex.name}`} className="h-48 w-full object-cover" />
            ) : (
              <div className={`relative flex h-48 flex-col items-center justify-center bg-gradient-to-br ${ex.hue} px-4`}>
                <span className="font-display text-3xl font-bold tracking-[0.15em] text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.7)]">{ex.name}</span>
                <span className="mt-2 text-xs uppercase tracking-widest text-white/80">{ex.formation}</span>
              </div>
            )}
            <div className="flex items-center justify-between px-5 py-4">
              <span className="text-sm text-muted2">{ex.bg} • <span style={{ color: ex.color }}>●</span> {ex.color}</span>
              <span className="text-sm font-semibold text-violet2 group-hover:text-sky2">Try this →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
