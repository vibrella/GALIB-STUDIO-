import Link from "next/link";
import { Sparkles, ArrowRight, Play } from "lucide-react";

/** Cinematic hero preview: a real AI-generated example image (not the user's likeness — the portrait here is a stylised illustration). Real generations use the AI API from the user's own photo. */
export function DronePreview({ name = "GALIB" }: { name?: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0B1024] via-[#0A0F22] to-[#080B16] shadow-glow" role="img" aria-label={`AI-generated example of a drone light show spelling ${name} under a glowing portrait`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/examples/hero-galib.jpg" alt="AI-generated example: a drone light show portrait with the name GALIB in purple glowing drones over a city skyline at night" className="h-auto w-full object-cover" />
      <div className="relative flex flex-col items-center px-6 py-4">
        <p className="text-xs uppercase tracking-[0.3em] text-muted2">2,400 drones • Midnight sky • City skyline</p>
      </div>
      <p className="relative border-t border-white/5 px-5 py-3 text-center text-xs text-muted2">AI-generated example illustration — your generation is made by AI from your own photo.</p>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-violet2/30 bg-violet2/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-violet2">
          <Sparkles size={14} /> AI Drone Show Generator
        </span>
        <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] text-paper sm:text-5xl lg:text-6xl">
          Your Photo. Your Name. <span className="bg-gradient-to-r from-violet2 to-sky2 bg-clip-text text-transparent">Written in the Sky.</span>
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted2">
          Transform your favorite photograph into a breathtaking drone light show. Put your portrait and name among thousands of glowing lights in the night sky.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/generator" className="inline-flex items-center gap-2 rounded-full bg-violet2 px-7 py-3.5 text-sm font-semibold text-ink shadow-glow transition hover:bg-sky2">
            Create Your Drone Show <ArrowRight size={18} />
          </Link>
          <Link href="/#examples" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-paper transition hover:bg-white/5">
            <Play size={16} /> Explore Examples
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted2">No account needed to try • Your exact name, spelled correctly, every time</p>
      </div>
      <DronePreview name="GALIB" />
    </section>
  );
}
