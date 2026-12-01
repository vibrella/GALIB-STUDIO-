"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import AuthButtons from "./AuthButtons";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/generator", label: "AI Generator" },
  { href: "/creations", label: "My Creations" },
  { href: "/about", label: "About" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${pathname === item.href ? "bg-white/10 text-paper" : "text-muted2 hover:text-paper"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <AuthButtons />
          <Link href="/generator" className="rounded-full bg-violet2 px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sky2">Get Started</Link>
        </div>
        <button className="rounded-lg p-2 text-paper md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-white/5 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${pathname === item.href ? "bg-white/10 text-paper" : "text-muted2"}`}>{item.label}</Link>
            ))}
            <Link href="/generator" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-violet2 px-5 py-3 text-center text-sm font-semibold text-ink">Get Started</Link>
            <div className="mt-3"><AuthButtons /></div>
          </nav>
        </div>
      )}
    </header>
  );
}
