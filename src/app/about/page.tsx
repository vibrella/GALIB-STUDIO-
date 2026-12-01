import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About Galib Studio — Galib Studio", description: "What Galib Studio is, how it works, and what it honestly is — and is not." };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-paper sm:text-4xl">About Galib Studio</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted2">Your Photo. Your Name. Your Sky.</p>

      <div className="mt-8 space-y-6 leading-relaxed text-muted2">
        <p>Galib Studio is an AI-powered creative platform that turns a personal photograph into a spectacular drone light show image. You upload a portrait, enter a name or short message, choose a formation, colour, background and style — and the platform generates a night-sky artwork that looks like a real aerial drone show photographed with a high-end camera.</p>
        <p>The idea is simple: a drone show is one of the most spectacular ways to celebrate a person. Thousands of lights, one face, one name, written across the sky. Real drone shows cost a fortune and need permits, pilots and a venue. Galib Studio gives anyone the image — for a birthday, an anniversary, a proposal, a graduation, or just because.</p>

        <h2 className="pt-4 font-display text-2xl font-semibold text-paper">How it actually works</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Your uploaded photo is sent, together with a detailed creative prompt, to a real AI image-generation service (Google Gemini 2.5 Flash Image by default, with OpenAI gpt-image-1 as a configurable fallback). The model uses your photo as a visual reference for the portrait.</li>
          <li>Because image models frequently misspell text, your exact name is never left to the model alone. After generation, Galib Studio renders your exact spelling as glowing drone dots and composites it onto the artwork. If the model painted a wrong spelling, the composited text is the one you see.</li>
          <li>Your result is stored securely and can be downloaded as PNG or JPG. Signed-in users find it in My Creations; guests keep a copy in their own browser.</li>
        </ol>

        <h2 className="pt-4 font-display text-2xl font-semibold text-paper">What it is — and what it is not</h2>
        <p><strong className="text-paper">It is</strong> AI-generated artwork inspired by real drone shows. <strong className="text-paper">It is not</strong> a photograph of a real drone show, and no physical drones fly. Please do not present a Galib Studio image as a photo of a real event.</p>
        <p>Faces are recreated as best the model supports from your reference photo. Results vary with photo quality, lighting and angle, and the model may soften or alter features. A clear, front-facing, well-lit portrait gives the most recognisable result.</p>

        <h2 className="pt-4 font-display text-2xl font-semibold text-paper">Privacy, in short</h2>
        <p>Your photo is used only to generate your artwork. Uploads and results are stored in private storage, served by signed URLs, and never shown to other users. You can delete your creations at any time, and you can ask for your data to be removed entirely. Full details are in the <Link href="/privacy" className="text-violet2 underline">Privacy Policy</Link>.</p>

        <div className="rounded-3xl border border-violet2/30 bg-panel p-6 text-center">
          <p className="font-display text-xl font-semibold text-paper">Ready to write your name in the sky?</p>
          <Link href="/generator" className="mt-4 inline-block rounded-full bg-violet2 px-7 py-3 text-sm font-semibold text-ink hover:bg-sky2">Create Your Drone Show</Link>
        </div>
      </div>
    </div>
  );
}
