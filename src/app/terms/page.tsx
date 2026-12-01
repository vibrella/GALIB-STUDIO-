import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms and Conditions — Galib Studio", description: "The terms for using Galib Studio, your generated images, and what you may and may not upload." };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-paper sm:text-4xl">Terms and Conditions</h1>
      <p className="mt-2 text-sm text-muted2">Last updated: 1 December 2026 • Galib Studio</p>
      <div className="mt-8 space-y-6 leading-relaxed text-muted2">
        <section><h2 className="font-display text-xl font-semibold text-paper">1. The service</h2><p className="mt-2">Galib Studio provides an AI-generated image service. You upload a photograph and a name, and the service produces an artwork that looks like a drone light show. The output is AI-generated art inspired by real drone shows — it is not a photograph of a real drone show, and no physical drones are involved.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">2. Your uploads</h2><p className="mt-2">You must only upload photographs you have the right to use — normally your own photo, or a photo you have permission to use. Do not upload photos of other people without their consent, photos of children, or any image that is illegal, defamatory, or infringing. You are responsible for what you upload. We may refuse, or remove, any generation that breaches these terms.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">3. Your generated images</h2><p className="mt-2">Images generated from your own photo are yours to download, share and use personally, including on social media. You may not present a generated image as a photograph of a real drone show or a real event. Commercial use is permitted for images of yourself; if an image depicts someone else, you need their permission. We make no guarantee that a generated face will be an accurate likeness, and the service is provided “as is” without warranties about accuracy.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">4. Acceptable use</h2><p className="mt-2">Do not use the service to impersonate anyone, to harass or deceive, to create misleading content about real events, or to generate images of real people without consent. Do not attempt to abuse, overload or reverse-engineer the service, access other users&apos; images, or circumvent access controls.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">5. Accounts</h2><p className="mt-2">You may try the generator as a guest. If you create an account, keep your credentials safe and do not share them. You are responsible for activity under your account. We may suspend accounts that breach these terms.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">6. Availability and limits</h2><p className="mt-2">Generation depends on third-party AI providers and may be slow, rate-limited or temporarily unavailable. We show honest status and errors and never fabricate a result. We may set fair-use limits on generations to keep the service running for everyone.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">7. Liability</h2><p className="mt-2">To the extent permitted by law, Galib Studio is not liable for indirect or consequential loss arising from use of the service, including where a generated image is inaccurate, delayed, or fails. Our total liability for any claim is limited to the amount you paid for the service in the preceding 12 months (zero if you used the free service).</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">8. Changes</h2><p className="mt-2">These terms may change; the updated date above will change and continued use means you accept the updated terms. If you do not agree, stop using the service and delete your creations.</p></section>
      </div>
    </div>
  );
}
