"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, RefreshCw, Sparkles } from "lucide-react";
import { BACKGROUNDS, DRONE_COLORS, FORMATIONS, MAX_NAME_LENGTH, VISUAL_STYLES, type BackgroundId, type DroneColorId, type FormationId, type VisualStyleId } from "@/lib/constants";
import { isAllowedPhotoTypeClient } from "@/lib/validation";
import GenerationProgress from "./GenerationProgress";
import ResultView from "./ResultView";

type Phase = "form" | "generating" | "result" | "error";

export type GeneratorSettings = {
  displayName: string;
  formation: FormationId;
  droneColor: DroneColorId;
  background: BackgroundId;
  style: VisualStyleId;
};

const DEFAULTS: GeneratorSettings = {
  displayName: "GALIB",
  formation: "portrait-name",
  droneColor: "purple",
  background: "midnight-sky",
  style: "ultra-realistic",
};

function loadGuestCreations(): { id: string; imageUrl: string; displayName: string; createdAt: string }[] {
  try { return JSON.parse(localStorage.getItem("galib-studio-guest-creations") ?? "[]"); } catch { return []; }
}

export default function GeneratorForm({ initialName }: { initialName?: string }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [settings, setSettings] = useState<GeneratorSettings>({ ...DEFAULTS, displayName: (initialName ?? "GALIB").toUpperCase().slice(0, MAX_NAME_LENGTH) });
  const [phase, setPhase] = useState<Phase>("form");
  const [jobId, setJobId] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pickFile = useCallback((file: File) => {
    const problem = isAllowedPhotoTypeClient(file);
    if (problem) { setError(problem); return; }
    setError(null);
    setUploadProgress(0);
    // FileReader gives us real read progress for the local preview.
    const reader = new FileReader();
    reader.onprogress = (e) => { if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100)); };
    reader.onload = () => { setUploadProgress(100); setTimeout(() => setUploadProgress(null), 400); };
    reader.readAsDataURL(file);
    setPhoto(file);
    setPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
  }, []);

  function removePhoto() {
    setPhoto(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function generate() {
    if (!photo) { setError("Please upload a photograph first (Step 1)."); return; }
    if (!settings.displayName.trim()) { setError("Please enter a name or short message (Step 2)."); return; }
    setError(null); setPhase("generating"); setResultUrl(null);
    const form = new FormData();
    form.append("photo", photo);
    form.append("displayName", settings.displayName);
    form.append("formation", settings.formation);
    form.append("droneColor", settings.droneColor);
    form.append("background", settings.background);
    form.append("style", settings.style);
    try {
      const res = await fetch("/api/generate", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `Generation failed (${res.status}).`);
      setJobId(data.id);
      setResultUrl(data.imageUrl);
      setPhase("result");
      // Guest fallback: keep a local record so My Creations can show it.
      try {
        const list = loadGuestCreations();
        list.unshift({ id: data.id, imageUrl: data.imageUrl, displayName: settings.displayName, createdAt: new Date().toISOString() });
        localStorage.setItem("galib-studio-guest-creations", JSON.stringify(list.slice(0, 30)));
      } catch { /* storage unavailable */ }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed. Please try again.");
      setPhase("error");
    }
  }

  const sel = (active: boolean) => active ? "border-violet2 bg-violet2/15 text-paper" : "border-white/10 bg-panel text-muted2 hover:border-white/25 hover:text-paper";

  if (phase === "generating") {
    return (
      <GenerationProgress
        jobId={jobId}
        onDone={(url, id) => { setResultUrl(url); setJobId(id); setPhase("result"); }}
        onError={(msg) => { setError(msg); setPhase("error"); }}
      />
    );
  }

  if (phase === "result" && resultUrl) {
    return (
      <ResultView
        imageUrl={resultUrl}
        displayName={settings.displayName}
        onGenerateAgain={generate}
        onEditSettings={() => setPhase("form")}
        onCreateAnother={() => { removePhoto(); setSettings(DEFAULTS); setResultUrl(null); setJobId(null); setPhase("form"); }}
      />
    );
  }

  return (
    <div className="space-y-10">
      {error && <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">{error}</p>}

      {/* STEP 1 — Upload */}
      <section aria-labelledby="step1">
        <h2 id="step1" className="font-display text-xl font-semibold text-paper"><span className="text-violet2">Step 1</span> — Upload your photograph</h2>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload photograph" onChange={(e) => { const f = e.target.files?.[0]; if (f) pickFile(f); }} />
        {!preview ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files?.[0]; if (f) pickFile(f); }}
            className={`mt-4 flex w-full flex-col items-center rounded-3xl border-2 border-dashed px-6 py-14 transition ${dragging ? "border-violet2 bg-violet2/10" : "border-white/15 bg-panel hover:border-violet2/50"}`}
          >
            <Upload size={32} className="text-violet2" />
            <span className="mt-3 font-medium text-paper">Drag &amp; drop your photo here, or click to browse</span>
            <span className="mt-1 text-sm text-muted2">JPG, JPEG, PNG or WEBP • up to 10 MB • clear front-facing portrait works best</span>
          </button>
        ) : (
          <div className="mt-4 flex flex-col items-start gap-4 rounded-3xl border border-white/10 bg-panel p-5 sm:flex-row">
            <Image src={preview} alt="Your uploaded photograph preview" width={240} height={240} className="h-48 w-48 rounded-2xl object-cover" unoptimized />
            <div className="flex-1">
              <p className="font-medium text-paper">{photo?.name}</p>
              <p className="mt-1 text-sm text-muted2">{photo ? `${(photo.size / 1024 / 1024).toFixed(2)} MB • ${photo.type}` : ""}</p>
              {uploadProgress !== null && (
                <div className="mt-3" aria-label={`Upload progress ${uploadProgress}%`}>
                  <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet2 transition-all" style={{ width: `${uploadProgress}%` }} /></div>
                  <p className="mt-1 text-xs text-muted2">Reading photo… {uploadProgress}%</p>
                </div>
              )}
              <div className="mt-4 flex gap-2">
                <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-paper hover:bg-white/5"><RefreshCw size={15} /> Replace</button>
                <button onClick={removePhoto} className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"><X size={15} /> Remove</button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* STEP 2 — Name */}
      <section aria-labelledby="step2">
        <h2 id="step2" className="font-display text-xl font-semibold text-paper"><span className="text-violet2">Step 2</span> — Enter your name</h2>
        <label htmlFor="displayName" className="mt-4 block text-sm text-muted2">Name or short message (English letters and numbers only)</label>
        <input
          id="displayName" type="text" value={settings.displayName} maxLength={MAX_NAME_LENGTH}
          onChange={(e) => setSettings({ ...settings, displayName: e.target.value.toUpperCase().replace(/[^A-Z0-9 '\-]/g, "") })}
          placeholder="GALIB"
          className="mt-2 w-full rounded-2xl border border-white/10 bg-panel px-5 py-4 font-display text-2xl font-bold tracking-[0.15em] text-paper outline-none focus:border-violet2"
        />
        <p className="mt-2 text-xs text-muted2">{settings.displayName.length} / {MAX_NAME_LENGTH} characters • Spelled exactly as shown — drone-dot compositing guarantees it.</p>
      </section>

      {/* STEP 3 — Formation */}
      <section aria-labelledby="step3">
        <h2 id="step3" className="font-display text-xl font-semibold text-paper"><span className="text-violet2">Step 3</span> — Choose drone formation</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Drone formation">
          {FORMATIONS.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={settings.formation === f.id} onClick={() => setSettings({ ...settings, formation: f.id })} className={`rounded-2xl border p-4 text-left transition ${sel(settings.formation === f.id)}`}>
              <span className="block font-display font-semibold">{f.label}</span>
              <span className="mt-1 block text-sm opacity-80">{f.description}</span>
            </button>
          ))}
        </div>
      </section>

      {/* STEP 4 — Customise */}
      <section aria-labelledby="step4">
        <h2 id="step4" className="font-display text-xl font-semibold text-paper"><span className="text-violet2">Step 4</span> — Customize your drone show</h2>
        <h3 className="mt-5 text-sm font-semibold uppercase tracking-widest text-muted2">Drone colour</h3>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Drone colour">
          {DRONE_COLORS.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={settings.droneColor === c.id} onClick={() => setSettings({ ...settings, droneColor: c.id })} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${sel(settings.droneColor === c.id)}`}>
              <span className="h-4 w-4 rounded-full border border-white/30" style={{ background: c.hex2 ? `linear-gradient(135deg, ${c.hex}, ${c.hex2})` : c.hex }} />
              {c.label}
            </button>
          ))}
        </div>
        <h3 className="mt-6 text-sm font-semibold uppercase tracking-widest text-muted2">Background</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Background">
          {BACKGROUNDS.map((b) => (
            <button key={b.id} type="button" role="radio" aria-checked={settings.background === b.id} onClick={() => setSettings({ ...settings, background: b.id })} className={`rounded-2xl border p-4 text-left transition ${sel(settings.background === b.id)}`}>
              <span className="block font-display font-semibold">{b.label}</span>
              <span className="mt-1 block text-sm opacity-80">{b.description}</span>
            </button>
          ))}
        </div>
        <h3 className="mt-6 text-sm font-semibold uppercase tracking-widest text-muted2">Visual style</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="Visual style">
          {VISUAL_STYLES.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={settings.style === s.id} onClick={() => setSettings({ ...settings, style: s.id })} className={`rounded-2xl border p-4 text-left transition ${sel(settings.style === s.id)}`}>
              <span className="block font-display font-semibold">{s.label}</span>
              <span className="mt-1 block text-sm opacity-80">{s.description}</span>
            </button>
          ))}
        </div>
      </section>

      {/* STEP 5 — Generate */}
      <section aria-labelledby="step5">
        <h2 id="step5" className="font-display text-xl font-semibold text-paper"><span className="text-violet2">Step 5</span> — Generate</h2>
        <button onClick={generate} disabled={!photo} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-violet2 px-8 py-4 text-base font-semibold text-ink shadow-glow transition hover:bg-sky2 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto">
          <Sparkles size={20} /> Generate My Drone Show
        </button>
        {!photo && <p className="mt-3 text-sm text-muted2">Upload a photo in Step 1 to enable generation. No account needed — guests can try it free.</p>}
        {phase === "error" && <p className="mt-3 text-sm text-red-300">Generation did not complete. Check the error above, adjust your photo or settings, and try again.</p>}
      </section>
    </div>
  );
}
