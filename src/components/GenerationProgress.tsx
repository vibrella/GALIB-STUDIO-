"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

/**
 * Honest loading state. The spec forbids fake progress percentages, so this
 * shows only the current stage (indeterminate spinner + animated dots) and
 * polls the real job status. Stages rotate on a timer purely as messaging —
 * the component never claims a % complete.
 */
const STAGES = [
  "Preparing your portrait…",
  "Creating drone formation…",
  "Lighting up your name…",
  "Finalizing your artwork…",
];

export default function GenerationProgress({ jobId, onDone, onError }: {
  jobId: string | null;
  onDone: (imageUrl: string, id: string) => void;
  onError: (message: string) => void;
}) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetch(`/api/generate?id=${encodeURIComponent(jobId)}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.status === "completed" && data.imageUrl) onDone(data.imageUrl, jobId);
        else if (data.status === "failed") onError(data.error ?? "Generation failed. Please try again.");
      } catch { /* keep polling; the POST response is the primary path */ }
    };
    const t = setInterval(poll, 5000);
    return () => { cancelled = true; clearInterval(t); };
  }, [jobId, onDone, onError]);

  return (
    <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-panel px-6 py-14 text-center" role="status" aria-live="polite">
      <Loader2 className="h-10 w-10 animate-spin text-violet2" />
      {/* animated drone particles */}
      <div className="mt-6 flex gap-2" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="h-2 w-2 animate-pulse rounded-full bg-violet2" style={{ animationDelay: `${i * 0.15}s`, opacity: 0.4 + (i % 3) * 0.3 }} />
        ))}
      </div>
      <p className="mt-5 font-display text-xl font-semibold text-paper">{STAGES[stage]}</p>
      <p className="mt-2 max-w-md text-sm text-muted2">This usually takes 20–90 seconds. Please keep this tab open — we will show your artwork as soon as the AI finishes. No progress percentage is shown because the real work happens on the AI provider, not here.</p>
      <div className="mt-6 h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-1/3 animate-[progress_1.6s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-violet2 to-sky2" />
      </div>
      <style>{`@keyframes progress { 0% { transform: translateX(-100%);} 100% { transform: translateX(300%);} }`}</style>
    </div>
  );
}
