# GALIB STUDIO — AI Drone Show Photo Generator

**Your Photo. Your Name. Your Sky.**

Galib Studio is a production-ready Next.js 14 web app. A user uploads a photograph, enters a name (max 20 characters), picks a formation, drone colour, background and visual style, and gets a realistic-looking drone light show image — their portrait and name written in thousands of glowing drones in the night sky.

## How generation really works (no fake AI)

1. **Real AI provider.** `POST /api/generate` sends the uploaded photo + a detailed creative prompt to a real image model with reference-image support:
   - **Primary (default): Google Gemini 2.5 Flash Image** (`gemini-2.5-flash-image`, "Nano Banana") — `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent`, API key server-side only via `GEMINI_API_KEY`. Optional higher-quality model via `GEMINI_IMAGE_MODEL=gemini-3-pro-image-preview`.
   - **Fallback: OpenAI gpt-image-1** — `POST https://api.openai.com/v1/images/edits` (multipart, `input_fidelity=high`). **Requires an OpenAI organisation with verified-organisation access**; without it the API returns 403. Select with `IMAGE_PROVIDER=openai` + `OPENAI_API_KEY`.
   - Provider abstraction lives in `src/lib/providers/` (`ImageProvider` interface + `getImageProvider()`). Add a vendor by implementing the interface and registering it there.
2. **Exact-name guarantee.** Image models often misspell names, so the model is never trusted with the spelling. After the AI returns the portrait, `src/lib/drone-text.ts` renders the exact display name as glowing drone dots (sampled points along the letterforms, with bloom) and composites it onto the lower third with `sharp`. For **Name Only**, the composited name is the main subject. This is documented honestly in code and in the About/FAQ pages.
3. **Honest progress.** The UI shows staged messages ("Preparing your portrait…", "Creating drone formation…", …) with an indeterminate spinner. **No fake percentage** is ever shown. If the provider fails or the 120 s timeout fires, the API returns a clear JSON error and the generation row is marked `failed` — never a fake success.
4. **Secure backend.** API keys live only in server env vars, never in frontend JS. Uploads are validated server-side (max 10 MB, JPG/PNG/WEBP, magic-byte sniffing). Generation rows track `queued / processing / completed / failed`. Results go to private Supabase Storage (signed URLs) with a local `public/generated/` fallback when Supabase is not configured.

## Tech stack

- Frontend: Next.js 14 App Router + TypeScript + Tailwind CSS, `lucide-react`, Space Grotesk headings + DM Sans body (`next/font/google`).
- Backend: Next.js Route Handlers (Node runtime, `maxDuration: 150`).
- Auth / DB / Storage: Supabase Auth (email + Google OAuth), Postgres + RLS, private Storage buckets `originals` + `generated`.
- Image processing: `sharp` (drone-dot compositing, PNG normalisation).

## Pages

| Route | Page |
| --- | --- |
| `/` | Home / landing (hero, example gallery, How It Works, features, FAQ) |
| `/generator` | AI Drone Generator — 5 steps: upload, name, formation, customise, generate |
| `/creations` | My Creations — account creations + clearly-labelled guest creations (this browser only) |
| `/about` | About Galib Studio (incl. honest "what it is / is not") |
| `/privacy` | Privacy Policy |
| `/terms` | Terms and Conditions |

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in keys (see below)
npm run dev                  # http://localhost:3000
```

## Environment variables

See `.env.example`. Required for live generation:

| Variable | Required for | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Live generation (default provider) | Google AI Studio key. Server-only. |
| `GEMINI_IMAGE_MODEL` | Optional | Default `gemini-2.5-flash-image`; `gemini-3-pro-image-preview` for higher quality. |
| `IMAGE_PROVIDER` | Provider choice | `gemini` (default) or `openai`. |
| `OPENAI_API_KEY` | OpenAI fallback | Only if `IMAGE_PROVIDER=openai`. Needs verified-org access to `gpt-image-1`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth / DB / Storage | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth / DB | Supabase anon key (public, safe in browser). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server writes | **Server-only. Never expose.** Used by API routes to write generations + storage. |
| `ALLOW_GUEST_GENERATION` | Guest mode | Default `true`. Set `false` to require sign-in. |
| `NEXT_PUBLIC_SITE_URL` | Auth callbacks | e.g. `https://galib-studio.vercel.app`. |

Without any keys, the app still runs: pages, forms and validation all work, guest mode works, and generation returns a clear error naming the missing key instead of a fake image.

## Supabase setup

1. Create a project at https://supabase.com/dashboard.
2. SQL Editor → run `supabase/migrations/001_init.sql` (creates `profiles` + `generations`, indexes, RLS policies).
3. Storage → create **private** buckets `originals` and `generated` (see the SQL comments for the bucket DDL).
4. Authentication → Providers → enable **Email** and **Google** (add your Google OAuth client ID/secret; set the redirect URL to `<site-url>/auth/callback` — the app uses Supabase's built-in callback handling via `@supabase/ssr`).
5. Copy the project URL, anon key and service-role key into `.env.local` / Vercel env vars.

### Database

```sql
profiles(id uuid → auth.users, email, name, created_at)
generations(id uuid, user_id uuid nullable (guest), original_image_url,
  generated_image_url, display_name, drone_color, background, formation,
  style, generation_status queued|processing|completed|failed,
  error_message, provider, created_at)
```

RLS: users see only their own rows. Guest rows (`user_id IS NULL`) are not readable through RLS; guests re-fetch a single result by id through `/api/generate?id=`.

## Deploy to Vercel

```bash
npx vercel            # or connect the repo in the Vercel dashboard
```

Then set **all** env vars above in Vercel → Project → Settings → Environment Variables (Production + Preview), and redeploy. Set `NEXT_PUBLIC_SITE_URL` to the deployed domain. No API key is ever bundled into the frontend — `GEMINI_API_KEY`, `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are read only in server code.

## API

### `POST /api/generate` (multipart/form-data)

Fields: `photo` (File), `displayName`, `formation`, `droneColor`, `background`, `style`.
Returns `200 { id, imageUrl, status: "completed" }` or an error JSON `{ error }` with a clear message (400 validation, 401 guest-disabled, 502 provider failure, 504 timeout).

### `GET /api/generate?id=<uuid>`

Job status polling: `{ id, status, imageUrl?, displayName, error? }`.

### `GET /api/generations` / `DELETE /api/generations?id=<uuid>`

Signed-in user's own creations (list / delete). Auth-aware; RLS is the backstop.

## Test checklist

- [ ] Landing page renders on desktop + mobile; all nav links work; no placeholder pages.
- [ ] Upload: drag-drop + browse, preview, replace, remove; reject non-images, >10 MB, empty files (client + server).
- [ ] Name: 20-char limit, counter, invalid characters stripped; exact spelling appears in the result.
- [ ] Generate without keys → clear error naming the missing key, no fake image.
- [ ] Generate with `GEMINI_API_KEY` → real image in 20–90 s; staged messages only (no %), result screen with PNG + JPG downloads (JPG is a real JPEG via canvas conversion).
- [ ] "Generate Again", "Edit Settings", "Create Another" all work.
- [ ] Sign up / sign in / Google / forgot password / log out (Supabase configured).
- [ ] My Creations: signed-in creations list, download, delete (with confirm); guest creations shown separately and labelled "this browser only"; empty state for new users.
- [ ] Mobile responsiveness (320 px → desktop), accessible labels, error states.
- [ ] `npm run build` passes; `npx tsc --noEmit` clean.
- [ ] Verify RLS: a second account cannot list or delete the first account's generations.
- [ ] Verify no secret appears in client bundles (`grep -r GEMINI_API_KEY src/components src/app/page.tsx` should be empty outside server files).

## Project structure

```
src/app/            layout, home, generator, creations, about, privacy, terms
src/app/api/        generate (POST/GET), generations (GET/DELETE)
src/components/     Header, Footer, Logo, Hero, ExampleGallery, HowItWorks,
                    Features, FAQ, GeneratorForm, GenerationProgress,
                    ResultView, CreationsGrid, AuthButtons, EmptyState
src/lib/            constants, validation, prompt, drone-text, providers/
src/lib/supabase/   client, server, middleware
supabase/migrations/001_init.sql
```

## License

MIT — see [LICENSE](LICENSE).
