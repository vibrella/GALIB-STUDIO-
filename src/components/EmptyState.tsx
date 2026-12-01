import Link from "next/link";
import { ImageOff } from "lucide-react";

export default function EmptyState({ title, body, ctaHref = "/generator", ctaLabel = "Create Your Drone Show" }: {
  title: string; body: string; ctaHref?: string; ctaLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 bg-panel px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-violet2"><ImageOff size={28} /></span>
      <h3 className="mt-5 font-display text-xl font-semibold text-paper">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted2">{body}</p>
      <Link href={ctaHref} className="mt-6 rounded-full bg-violet2 px-6 py-3 text-sm font-semibold text-ink hover:bg-sky2">{ctaLabel}</Link>
    </div>
  );
}
