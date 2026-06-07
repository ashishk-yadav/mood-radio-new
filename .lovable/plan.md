
# Plan: Generate Claude Code Handoff Document

Create a single Markdown file `HANDOFF_CLAUDE_CODE.md` at the project root that Claude Code (running locally with access to both the MoodRadio frontend repo and the `songs-api` repo) can read and act on without needing the prior chat history.

## Document Sections

1. **Project Overview**
   - MoodRadio: lean-back mood-based music web app (React + Vite + Tailwind, deployed via Lovable).
   - Backend: separate `songs-api` Node/Express service deployed to Google Cloud Run; uses Cloud SQL (Postgres) + GCS signed URLs.
   - Architecture diagram (from `.lovable/plan.md`).

2. **Current Deployment State**
   - Frontend: live on Lovable (`https://mood-radio.lovable.app`), expects `VITE_SONGS_API_URL`.
   - songs-api: pushed to a GitHub repo, being deployed via Google Cloud Console "Deploy from repository" (Cloud Build + Buildpack/Dockerfile).
   - Cloud Run service name: `mood-radio-new-songs-api`, region appears to be `australia-southeast1`.
   - Current revision (`...-00002-dvl`) is stuck on `gcr.io/cloudrun/placeholder` image because builds keep failing.

3. **Active Blocker**
   - Latest Cloud Build failure:
     ```
     npm error The `npm ci` command can only install with an existing
     package-lock.json or npm-shrinkwrap.json...
     ```
   - Root cause: `songs-api/` repo has no `package-lock.json` (likely only `bun.lockb` or nothing); the `songs-api/Dockerfile` runs `npm ci`.

4. **Required Fix (Claude Code's job)**
   - In the local `songs-api` repo:
     - Run `npm install --package-lock-only` to generate `package-lock.json` without installing node_modules, OR run a full `npm install`.
     - Commit `package-lock.json` and push to GitHub.
   - Alternative if user prefers bun-only: change `Dockerfile` to use `bun install --frozen-lockfile` and ensure `bun.lockb` is committed. Recommend the npm route since the existing Dockerfile already uses npm.
   - Verify `Dockerfile`, `.dockerignore`, and `package.json` are consistent (don't `.dockerignore` the lockfile).

5. **Re-deploy Steps**
   - Trigger a new build from Google Cloud Console (Cloud Run → service → "Edit & deploy new revision" → Deploy).
   - Or use CLI fallback:
     ```bash
     gcloud run deploy mood-radio-new-songs-api \
       --source . \
       --region australia-southeast1 \
       --add-cloudsql-instances PROJECT_ID:REGION:DB_INSTANCE \
       --set-env-vars "INSTANCE_CONNECTION_NAME=...,DB_NAME=moodradio,DB_USER=moodradio,DB_PASSWORD=...,GCS_BUCKET_NAME=...,ALLOWED_ORIGINS=https://mood-radio.lovable.app" \
       --allow-unauthenticated
     ```

6. **Validation Checklist**
   - `curl https://<service-url>/health` returns 200.
   - `curl -X POST https://<service-url>/get-songs -H 'Content-Type: application/json' -d '{"mood":"chill","limit":5}'` returns JSON with signed GCS URLs.
   - Cloud SQL `songs` table is populated; GCS bucket contains matching MP3 paths.
   - IAM: service account has `cloudsql.client`, `storage.objectViewer`, `iam.serviceAccountTokenCreator`.

7. **Frontend Hook-up (after API is live)**
   - Set `VITE_SONGS_API_URL` env var in Lovable to the Cloud Run URL.
   - `src/lib/musicApi.ts` already reads `import.meta.env.VITE_SONGS_API_URL` and falls back to mock songs otherwise.

8. **Key Files / Pointers**
   - `songs-api/Dockerfile`, `songs-api/package.json`, `songs-api/src/index.ts`, `songs-api/src/db.ts`, `songs-api/src/gcs.ts`, `songs-api/DEPLOY.md`.
   - Frontend: `src/lib/musicApi.ts`, `src/hooks/useMusic.ts`, `src/components/AudioPlayer.tsx`.
   - Full architecture & playback rules: `.lovable/plan.md`.

9. **Open Questions for the User / Claude Code**
   - GCP project ID, Cloud SQL instance connection name, DB password, GCS bucket name (not yet shared).
   - Whether to standardize on npm or bun for `songs-api`.

## Deliverable

A single file: `HANDOFF_CLAUDE_CODE.md` at project root (will also be copied to `/mnt/documents/HANDOFF_CLAUDE_CODE.md` as a downloadable artifact). No code changes to the app itself.
