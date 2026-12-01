import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy — Galib Studio", description: "How Galib Studio collects, uses, stores and deletes your photos, account data and generated images." };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-paper sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted2">Last updated: 1 December 2026 • Galib Studio</p>
      <div className="mt-8 space-y-6 leading-relaxed text-muted2">
        <section><h2 className="font-display text-xl font-semibold text-paper">1. What we collect</h2><p className="mt-2">When you use the generator we collect the photograph you upload, the name or message you enter, and the formation, colour, background and style you choose. If you create an account we collect your email address and any name you provide. We also collect basic technical data needed to run the service, such as the time of a generation and whether it succeeded or failed.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">2. How your photo is used</h2><p className="mt-2">Your photo is sent to the configured AI image provider (Google Gemini by default, or OpenAI if the operator has selected it) solely to generate your drone show artwork. It is not used for advertising, not sold, and not used to train a model by Galib Studio. The provider processes the image under its own terms — see Google&apos;s and OpenAI&apos;s privacy policies for their handling. Your exact name is composited onto the result on our own server, not sent anywhere else for that step.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">3. Storage and access</h2><p className="mt-2">Uploaded photos and generated images are stored in private object storage. They are not public. Generated images are served through time-limited signed URLs. Database access is restricted by row-level security so a signed-in user can only see their own generations. Guest generations (made without signing in) are stored with no user attached and are reachable only through the private generation link; a copy is also kept in your own browser&apos;s local storage, which you can clear at any time.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">4. How long we keep data</h2><p className="mt-2">Your creations are kept until you delete them. Deleting a creation removes its database row and its stored images. If you delete your account, your profile and your generations are removed. Guest images with no account may be removed automatically after a period of inactivity.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">5. Your rights</h2><p className="mt-2">You can download or delete your creations at any time from My Creations. You can ask for a copy of your data, or for all of your data to be deleted, by contacting the operator. Do not upload photographs of other people without their permission.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">6. Cookies and authentication</h2><p className="mt-2">We use cookies only to keep you signed in (Supabase Auth session cookies). We do not run third-party advertising trackers. If you sign in with Google, Google handles that sign-in under its own policy; we receive only the account details needed to create your profile.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">7. Children</h2><p className="mt-2">Galib Studio is not directed at children under 13. If you are under 18, please use it with a parent or guardian&apos;s permission.</p></section>
        <section><h2 className="font-display text-xl font-semibold text-paper">8. Changes</h2><p className="mt-2">If this policy changes, the updated date above will change and material changes will be noted on the site. Continued use after a change means you accept the updated policy.</p></section>
      </div>
    </div>
  );
}
