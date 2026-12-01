"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/lib/constants";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h2 className="text-center font-display text-3xl font-bold text-paper">Frequently asked questions</h2>
      <div className="mt-8 space-y-3">
        {FAQS.map((f, i) => (
          <div key={f.q} className="overflow-hidden rounded-2xl border border-white/10 bg-panel">
            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="font-medium text-paper">{f.q}</span>
              <ChevronDown size={18} className={`shrink-0 text-muted2 transition ${open === i ? "rotate-180" : ""}`} />
            </button>
            {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-muted2">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
