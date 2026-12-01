import type { Metadata } from "next";
import GeneratorForm from "@/components/GeneratorForm";

export const metadata: Metadata = {
  title: "AI Drone Generator — Galib Studio",
  description: "Upload your photo, enter your name, choose your formation and generate your drone light show.",
};

export default function GeneratorPage({ searchParams }: { searchParams?: { name?: string } }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-paper sm:text-4xl">AI Drone Generator</h1>
      <p className="mt-2 max-w-2xl text-muted2">
        Upload your photograph, enter your name, and create a spectacular drone light show image.
        Generation uses a real AI image model with your photo as a reference — plus drone-dot compositing so your name is always spelled exactly right.
      </p>
      <div className="mt-10">
        <GeneratorForm initialName={searchParams?.name} />
      </div>
    </div>
  );
}
