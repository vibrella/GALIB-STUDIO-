import Link from "next/link";
import Hero from "@/components/Hero";
import ExampleGallery from "@/components/ExampleGallery";
import HowItWorks from "@/components/HowItWorks";
import Features from "@/components/Features";
import FAQ from "@/components/FAQ";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ExampleGallery />
      <HowItWorks />
      <Features />
      <FAQ />
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl border border-violet2/30 bg-gradient-to-r from-violet2/20 via-panel to-sky2/20 px-6 py-12 text-center">
          <h2 className="font-display text-3xl font-bold text-paper">Your Photo. Your Name. Your Sky.</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted2">Ready to see yourself written in lights? It takes less than two minutes.</p>
          <Link href="/generator" className="mt-6 inline-block rounded-full bg-violet2 px-8 py-3.5 text-sm font-semibold text-ink shadow-glow hover:bg-sky2">Create Your Drone Show</Link>
        </div>
      </section>
    </>
  );
}
