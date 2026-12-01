import { Upload, Type, Layers, Wand2 } from "lucide-react";

const STEPS = [
  { icon: Upload, title: "1. Upload your photo", body: "Add a clear, front-facing portrait — JPG, PNG or WEBP up to 10 MB. Drag and drop works too." },
  { icon: Type, title: "2. Enter your name", body: "Up to 20 characters. Your exact spelling is composited as drone dots, so it is never misspelled." },
  { icon: Layers, title: "3. Choose your show", body: "Pick a formation, drone colour, background and visual style — portrait, name, heart, or all three." },
  { icon: Wand2, title: "4. Generate & download", body: "The AI builds your night-sky artwork in under two minutes. Download it as PNG or JPG and share it." },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-white/5 bg-panel/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-paper">How it works</h2>
        <p className="mt-2 text-muted2">Four steps from photo to sky.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <article key={s.title} className="rounded-3xl border border-white/10 bg-panel p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet2/15 text-violet2"><s.icon size={24} /></span>
              <h3 className="mt-4 font-display text-lg font-semibold text-paper">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted2">{s.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
