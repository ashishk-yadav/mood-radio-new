# MoodRadio — Handoff to Claude Code

This document hands off the current state of the **MoodRadio** project to Claude Code so you can finish deploying the backend (`songs-api`) and wire it to the live frontend. Read it top-to-bottom; everything you need is here.

---

## 1. Project Overview

**MoodRadio** is a lean-back, mood-based music web app.

- **Frontend:** React 18 + Vite + Tailwind + TypeScript. Hosted on Lovable.
  - Preview: https://id-preview--c24e2d86-65b6-4b17-8717-9b793949cfc7.lovable.app
  - Production: https://mood-radio.lovable.app
- **Backend (`songs-api`):** Node.js + Express. Deployed as a public Cloud Run service.
  - Reads song metadata from **Cloud SQL (PostgreSQL)**.
  - Generates **1-hour signed GCS URLs** for MP3 streaming (Workload Identity, no key files).
- **Auth/DB used by frontend itself:** Lovable Cloud (Supabase under the hood) for user accounts, favorites, recently-played, etc. The `songs-api` is independent of this.

### Architecture

```text
Browser
  │  fetch(VITE_SONGS_API_URL/get-songs)
  ▼
Cloud Run: songs-api  ──► Cloud SQL (songs table, GIN index on moods[])
                       └► GCS (signed URLs, 1h expiry)
Browser ──► streams MP3 directly from GCS signed URL
```

See `.lovable/plan.md` for the full product / playback spec (30-song batches, auto-refetch, reshuffle on Play, 5 actions/hour rate limiter, ad-injection postMessage interface).

---

## 2. Repos

| Repo | Purpose | Where Claude Code edits |
|------|---------|--------------------------|
| MoodRadio frontend (Lovable project) | The web app | Only if frontend wiring is needed |
| `songs-api` (separate GitHub repo) | Cloud Run backend | **Primary focus — fix here** |

The `songs-api/` folder inside the Lovable project is the reference copy of what should live in the standalone `songs-api` GitHub repo. Keep them in sync.

---

## 3. Current Deployment State

### Frontend
- Live on Lovable. Expects env var **`VITE_SONGS_API_URL`** (the public Cloud Run URL of `songs-api`).
- If `VITE_SONGS_API_URL` is unset, `src/lib/musicApi.ts` falls back to mock SoundHelix songs (useful for local dev, not for prod).

### Backend (`songs-api`)
- Pushed to GitHub and being deployed via **Google Cloud Console → Cloud Run → Deploy from repository** (Cloud Build picks up the `Dockerfile`).
- Service: **`mood-radio-new-songs-api`**, region **`australia-southeast1`**.
- Current revision: `mood-radio-new-songs-api-00002-dvl` is stuck on `gcr.io/cloudrun/placeholder` because **every build so far has failed**, so Cloud Run is still serving the bootstrap placeholder image.

---

## 4. Active Blocker 🛑

Latest Cloud Build failure (last attempt):

```
npm error code EUSAGE
npm error The `npm ci` command can only install with an existing
npm error package-lock.json or npm-shrinkwrap.json with lockfileVersion >= 1.
The command '/bin/sh -c npm ci' returned a non-zero code: 1
ERROR: build step 0 "gcr.io/cloud-builders/docker" failed
```

### Root cause
- `songs-api/Dockerfile` uses `npm ci` (or `npm install`) but the repo on GitHub has **no `package-lock.json`** committed. The project was likely initialized with `bun`, so only `bun.lockb` exists (or nothing at all).
- `npm ci` strictly requires `package-lock.json`. Build fails before the image is ever pushed → Cloud Run keeps the placeholder.

---

## 5. The Fix (do this first)

Work inside the **standalone `songs-api` GitHub repo** (not the copy in the Lovable project — though you should mirror the change there too so they don't drift).

### Recommended path: standardize on npm

```bash
cd songs-api

# 1. Generate package-lock.json without installing node_modules
npm install --package-lock-only

# 2. (Optional sanity check) do a real install locally to confirm deps resolve
npm install

# 3. Make sure .dockerignore does NOT exclude the lockfile
grep -E 'package-lock|lock' .dockerignore || echo "lockfile not ignored ✅"

# 4. Commit & push
git add package-lock.json
git commit -m "chore: add package-lock.json for Cloud Build (npm ci)"
git push
```

Then re-trigger the Cloud Run deploy (Console → Cloud Run → `mood-radio-new-songs-api` → **Edit & Deploy New Revision** → Deploy).

### Alternative path: standardize on bun

Only do this if the user prefers bun.

1. Ensure `bun.lockb` is committed (and not in `.dockerignore`).
2. Edit `songs-api/Dockerfile`:
   ```dockerfile
   FROM oven/bun:1 AS build
   WORKDIR /app
   COPY package.json bun.lockb ./
   RUN bun install --frozen-lockfile
   COPY . .
   RUN bun run build   # if the project compiles TS
   # ...runtime stage
   ```
3. Push and redeploy.

The npm path is preferred because the existing Dockerfile and Cloud Build buildpacks assume npm.

---

## 6. Re-deploy

### Option A — Console (what the user has been doing)
Cloud Run → `mood-radio-new-songs-api` → **Edit & Deploy New Revision** → Source: GitHub repo, branch `main`, build type `Dockerfile`, Dockerfile path `/Dockerfile` → Deploy.

### Option B — CLI (faster feedback)
From inside the `songs-api/` directory:

```bash
gcloud run deploy mood-radio-new-songs-api \
  --source . \
  --region australia-southeast1 \
  --allow-unauthenticated \
  --add-cloudsql-instances PROJECT_ID:REGION:DB_INSTANCE \
  --service-account songs-api-sa@PROJECT_ID.iam.gserviceaccount.com \
  --set-env-vars "INSTANCE_CONNECTION_NAME=PROJECT_ID:REGION:DB_INSTANCE,DB_NAME=moodradio,DB_USER=moodradio,DB_PASSWORD=REDACTED,GCS_BUCKET_NAME=YOUR_BUCKET,ALLOWED_ORIGINS=https://mood-radio.lovable.app" \
  --min-instances 0 --max-instances 10 --memory 256Mi --cpu 1
```

Tail build logs:
```bash
gcloud builds list --limit 1
gcloud builds log <BUILD_ID>
```

---

## 7. Validation Checklist

Once a revision deploys successfully and Cloud Run routes 100% traffic to it:

```bash
SERVICE_URL=https://mood-radio-new-songs-api-XXXX.australia-southeast1.run.app

# 1. Health
curl -i $SERVICE_URL/health
# Expect: 200 OK { ok: true } (or similar)

# 2. Get songs
curl -X POST $SERVICE_URL/get-songs \
  -H 'Content-Type: application/json' \
  -d '{"mood":"chill","limit":5}'
# Expect: { success: true, mood: "chill", songs: [...5 items with streamUrl signed GCS URLs...], count: 5 }

# 3. Click a streamUrl — should download/play an MP3 from GCS.
```

Also verify:
- Cloud SQL `songs` table exists, has rows, and `moods` arrays include the moods the frontend sends (see `src/lib/genres.ts`).
- GCS bucket contains MP3s whose object paths match `songs.gcs_path` values.
- Service account `songs-api-sa@PROJECT_ID.iam.gserviceaccount.com` has:
  - `roles/cloudsql.client`
  - `roles/storage.objectViewer`
  - `roles/iam.serviceAccountTokenCreator` (required for signed URLs without a key file)
- CORS: `ALLOWED_ORIGINS` env var includes `https://mood-radio.lovable.app` (and the Lovable preview origin if you want to test there too).

---

## 8. Wire to Frontend

After the API is healthy:

1. In Lovable: set the project env var **`VITE_SONGS_API_URL`** to the Cloud Run URL (no trailing slash).
2. Republish the frontend (Publish → Update).
3. Open https://mood-radio.lovable.app, pick a mood, confirm:
   - Network tab shows `POST <SERVICE_URL>/get-songs` → 200.
   - Audio element loads the returned `streamUrl` from GCS and plays.
   - After 30 songs, a fresh batch auto-loads for the same mood.

The frontend code is already done — `src/lib/musicApi.ts`, `src/hooks/useMusic.ts`, and `src/components/AudioPlayer.tsx` handle everything. No frontend changes should be needed unless the API response shape drifts from the `Song` interface in `src/lib/musicApi.ts`.

---

## 9. Key Files

### `songs-api/` (backend — your main focus)
- `Dockerfile` — multi-stage Node build, currently npm-based
- `package.json` — express, pg, @google-cloud/storage, cors
- `src/index.ts` — Express server, `POST /get-songs`, `GET /health`
- `src/db.ts` — pg Pool, Cloud SQL Unix socket, `getSongsByMood()`
- `src/gcs.ts` — signed URL generation via IAM identity
- `src/types.ts` — `SongRow` type
- `DEPLOY.md` — full original deploy guide (IAM setup, SQL schema, sample inserts)

### Frontend (reference only — don't change unless API contract changes)
- `src/lib/musicApi.ts` — `Song` type + `getSongsByMood(mood, language?)`
- `src/hooks/useMusic.ts` — playback state, auto-refetch, reshuffle, rate limiter
- `src/components/AudioPlayer.tsx` — hidden `<audio>` with blob preloading
- `src/hooks/useAdInjection.ts` — postMessage ad hook
- `src/pages/Index.tsx` — main UI

### Spec
- `.lovable/plan.md` — full architecture, playback rules, mobile/PWA considerations, security model

---

## 10. Expected API Contract

**Request**
```http
POST /get-songs
Content-Type: application/json

{ "mood": "chill", "language": "hindi", "limit": 30 }
```

**Response**
```json
{
  "success": true,
  "mood": "chill",
  "count": 30,
  "songs": [
    {
      "id": "uuid",
      "title": "Tum Hi Ho",
      "artist": "Arijit Singh",
      "album": "Aashiqui 2",
      "durationSeconds": 261,
      "streamUrl": "https://storage.googleapis.com/.../signed?...",
      "coverImageUrl": null
    }
  ]
}
```

Field names are camelCase on the wire (the API maps from snake_case DB columns). If you change this, also update the `Song` interface in `src/lib/musicApi.ts`.

---

## 11. SQL Schema (already in `songs-api/DEPLOY.md`)

```sql
CREATE TABLE songs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  artist text NOT NULL,
  album text,
  language text NOT NULL DEFAULT 'general',
  gcs_path text NOT NULL,
  moods text[] NOT NULL DEFAULT '{}',
  duration_seconds integer DEFAULT 0,
  cover_image_url text,
  is_active boolean DEFAULT true,
  play_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX idx_songs_moods  ON songs USING GIN (moods);
CREATE INDEX idx_songs_active ON songs (is_active) WHERE is_active = true;
```

---

## 12. Open Items / Info Claude Code May Need From the User

Ask the user for these if not already configured:

1. **GCP project ID** (e.g., `mood-radio-prod`).
2. **Cloud SQL instance connection name** — `PROJECT_ID:REGION:INSTANCE`.
3. **DB credentials** — `DB_NAME`, `DB_USER`, `DB_PASSWORD` (store password as a Cloud Run secret, not env var, ideally).
4. **GCS bucket name** holding the MP3s.
5. **Service account email** (default expected: `songs-api-sa@PROJECT_ID.iam.gserviceaccount.com`).
6. Decision: **npm vs bun** for the Docker build (default to npm).

---

## 13. TL;DR for Claude Code

1. `cd` into the `songs-api` repo.
2. `npm install --package-lock-only && git add package-lock.json && git commit -m "add lockfile" && git push`.
3. Redeploy from Cloud Run Console (or `gcloud run deploy --source .`).
4. Watch the build succeed; service revision should now point to a real image (not `cloudrun/placeholder`).
5. `curl` `/health` and `/get-songs` to validate.
6. Set `VITE_SONGS_API_URL` in Lovable to the new Cloud Run URL; republish frontend.
7. Confirm playback works end-to-end on https://mood-radio.lovable.app.

Good luck — ping the user if you need any of the GCP-side values in section 12.
