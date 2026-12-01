import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-panel">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted2">
            Your Photo. Your Name. Your Sky. Galib Studio turns your favourite photograph into a breathtaking drone light show image — your portrait and name written in thousands of glowing lights.
          </p>
          <p className="mt-4 text-xs text-muted2">AI-generated artwork inspired by real drone shows. No physical drones fly.</p>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-paper">Product</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted2">
            <li><Link className="hover:text-paper" href="/generator">AI Generator</Link></li>
            <li><Link className="hover:text-paper" href="/creations">My Creations</Link></li>
            <li><Link className="hover:text-paper" href="/about">About Galib Studio</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold text-paper">Legal</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted2">
            <li><Link className="hover:text-paper" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-paper" href="/terms">Terms and Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-muted2">
        © {new Date().getFullYear()} Galib Studio. All rights reserved.
      </div>
    </footer>
  );
}
