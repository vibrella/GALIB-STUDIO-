"use client";
import { useEffect, useState } from "react";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

/**
 * Sign in / account button. Works fully when Supabase is configured.
 * Without Supabase it shows a disabled "Sign In" with an honest tooltip —
 * guest generation still works.
 */
export default function AuthButtons() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, [configured]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage(null);
    try {
      const supabase = createClient();
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/generator` });
        if (error) throw error;
        setMessage("Password reset email sent — check your inbox.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Account created. Check your email to confirm, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setOpen(false);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Authentication failed.");
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/creations` } });
    if (error) { setMessage(error.message); setBusy(false); }
  }

  async function signOut() {
    await createClient().auth.signOut();
    setUser(null);
  }

  if (!configured) {
    return <span title="Sign-in needs Supabase — see README. Guest generation still works." className="cursor-not-allowed rounded-full border border-white/15 px-4 py-2 text-sm text-muted2">Sign In</span>;
  }
  if (user) {
    return (
      <span className="flex items-center gap-2">
        <span className="hidden items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-sm text-paper sm:flex"><UserIcon size={16} />{user.email}</span>
        <button onClick={signOut} className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-paper hover:bg-white/5"><LogOut size={16} /> Log out</button>
      </span>
    );
  }
  return (
    <span className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm text-paper hover:bg-white/5"><LogIn size={16} /> Sign In</button>
      {open && (
        <span className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-white/10 bg-panel p-5 shadow-card">
          <span className="block font-display text-base font-semibold text-paper">{mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Reset password"}</span>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <span className="block">
              <label htmlFor="auth-email" className="text-xs text-muted2">Email</label>
              <input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-violet2" placeholder="you@example.com" />
            </span>
            {mode !== "forgot" && (
              <span className="block">
                <label htmlFor="auth-password" className="text-xs text-muted2">Password</label>
                <input id="auth-password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-violet2" placeholder="At least 6 characters" />
              </span>
            )}
            {message && <span className="block rounded-lg bg-white/5 px-3 py-2 text-xs leading-relaxed text-paper">{message}</span>}
            <button disabled={busy} className="w-full rounded-full bg-violet2 py-2.5 text-sm font-semibold text-ink disabled:opacity-50">{busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset email"}</button>
          </form>
          <button onClick={google} disabled={busy} className="mt-2 w-full rounded-full border border-white/15 py-2.5 text-sm text-paper hover:bg-white/5">Continue with Google</button>
          <span className="mt-3 flex justify-between text-xs text-muted2">
            <button onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Have an account? Sign in" : "No account? Sign up"}</button>
            <button onClick={() => setMode("forgot")}>Forgot password?</button>
          </span>
        </span>
      )}
    </span>
  );
}
