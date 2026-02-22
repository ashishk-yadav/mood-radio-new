

# Final Plan: All-Google-Cloud Lean-Back Radio with Rate Limiting

## Summary

This plan builds a complete lean-back music player on Google Cloud. Users select a mood, 30 random songs load and play automatically. When all 30 are exhausted, a fresh batch of 30 loads for the same mood -- repeating indefinitely until the user picks a new mood. Pressing Play mid-batch reshuffles the current list (no new API call). A rate limiter caps users at 5 actions per hour (Play presses + mood changes combined) to protect resources.

---

## System Architecture

```text
User Browser
    |
    v
Cloud Run: Frontend SPA (Nginx)
    |
    | fetch(VITE_SONGS_API_URL/get-songs)
    v
Cloud Run: songs-api (Node.js, Workload Identity -- no static keys)
    |
    +---> Cloud SQL (PostgreSQL) -- song metadata, GIN-indexed
    +---> GCS -- generates 1-hour signed URLs for MP3s
    |
    v
User Browser streams MP3 directly from GCS signed URLs
(zero backend load during playback)
```

No static service account keys anywhere. The songs-api uses Workload Identity (IAM roles) for Cloud SQL and GCS access.

---

## Part 1: songs-api (Separate Cloud Run Service)

A standalone Node.js/Express project you deploy externally.

### Files

```text
songs-api/
  package.json          -- express, pg, @google-cloud/storage, cors
  tsconfig.json
  Dockerfile
  src/
    index.ts            -- Express server, POST /get-songs, GET /health
    db.ts               -- Cloud SQL pg Pool (Unix socket in Cloud Run)
    gcs.ts              -- Signed URL generation via IAM identity
    types.ts            -- Song type definitions
```

### POST /get-songs

- Input: `{ mood: string, language?: string, limit?: number }`
- Query: `SELECT id, title, artist, album, language, gcs_path, duration_seconds, cover_image_url FROM songs WHERE $1 = ANY(moods) AND is_active = true ORDER BY RANDOM() LIMIT $2`
- Generates signed GCS URLs (1-hour expiry) using IAM identity -- no JSON key file
- Returns: `{ success: true, mood, songs: Song[], count: number }`
- CORS restricted to frontend domain only

### IAM Roles on Service Account

| Role | Purpose |
|------|---------|
| roles/cloudsql.client | Connect to Cloud SQL |
| roles/storage.objectViewer | Read MP3 files from GCS |
| roles/iam.serviceAccountTokenCreator | Generate signed URLs without a key file |

### Scaling for 5,000+ Users

- Stateless, auto-scales on Cloud Run
- Each user makes 1 API call per ~105 minutes (30 songs x 3.5 min avg)
- 5,000 users at steady state = ~48 calls/minute
- GIN-indexed query runs in ~5ms
- PgBouncer recommended for connection pooling

---

## Part 2: Cloud SQL Table (Created Externally)

```text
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

CREATE INDEX idx_songs_moods ON songs USING GIN (moods);
CREATE INDEX idx_songs_active ON songs (is_active) WHERE is_active = true;
```

---

## Part 3: Frontend Changes (This Lovable Project)

### New Files

**`src/lib/musicApi.ts`**
- `Song` type: id, title, artist, album, durationSeconds, streamUrl, coverImageUrl
- `getSongsByMood(mood: string): Promise<Song[]>` -- calls `VITE_SONGS_API_URL/get-songs`

**`src/hooks/useMusic.ts`** -- Core lean-back hook with rate limiting

Playback rules:
1. User selects a mood --> fetch 30 random songs, start playing from song 1
2. Songs play one after another automatically, no user intervention
3. After song 30 ends --> automatically fetch another 30 random songs of the SAME mood, continue playing seamlessly. This repeats indefinitely until the user picks a new mood.
4. User presses Play while songs are still playing in the SAME mood --> reshuffle the current 30-song list, start playing a different song from the existing list (NO new API call, saves resources)
5. User selects a DIFFERENT mood --> fetch 30 songs for the new mood, start fresh

Rate limiting (client-side, enforced in the hook):
- Users get 5 "actions" per rolling hour
- An action = pressing Play on the same mood (reshuffle) OR selecting a new mood
- Automatic batch refetches when 30 songs are exhausted do NOT count as an action (they are system-initiated, not user-initiated)
- When limit is reached, show a toast: "You've reached the hourly limit. Music will keep playing!"
- Track actions as timestamps in an array; on each action, filter out timestamps older than 1 hour

Exposed state: `currentSong`, `isLoading`, `currentMood`, `playlist`, `currentIndex`, `actionsRemaining`, `loadPlaylist(mood)`, `handlePlayPress()`, `advanceToNext()`, `isPlaying`, `volume`, `setVolume`, `togglePlayPause`

**`src/components/AudioPlayer.tsx`** -- Hidden audio engine
- Hidden HTML5 `<audio>` element via forwardRef
- Smart preloading to save mobile data: while current song plays, fetch the NEXT song's URL as a Blob (`fetch()` + `URL.createObjectURL()`). When song ends, next plays instantly from local blob -- zero re-download, zero buffering
- Only preloads ONE song ahead (not entire batch)
- Revokes old blob URLs to prevent memory leaks
- `onEnded` callback integrates with ad injection before advancing
- Progress tracking: `currentTime`, `duration` via timeupdate event
- Ref methods: `play()`, `pause()`, `setVolume(n)`, `getCurrentTime()`, `getDuration()`

**`src/hooks/useAdInjection.ts`** -- External ad integration
- On song end: `window.postMessage({ type: 'SONG_ENDED', songIndex, mood, songTitle, artist }, '*')`
- Listens for: `{ type: 'PLAY_AD', adUrl: string, duration: number }` from external ad app
- 500ms timeout: if no response, next song plays automatically
- When ad plays: AudioPlayer plays the ad URL, then resumes normal playback
- Exposes: `isAdPlaying`, `adTimeRemaining`, `checkForAd(songIndex, mood): Promise<{adUrl, duration} | null>`
- MoodRadio contains ZERO ad selection logic -- fully controlled by the external app

**`src/pages/Premium.tsx`**
- Placeholder page: "Premium coming soon" with back link

### Modified Files

**`src/pages/Index.tsx`**
- Replace `useRadio` with `useMusic`
- Replace `RadioPlayer` with `AudioPlayer`
- Remove all station-related state and handlers
- `handleGenreClick(genre)`:
  - If same mood as current: calls `handlePlayPress()` (reshuffles, counted as action, rate-limited)
  - If different mood: calls `loadPlaylist(genre.name)` (counted as action, rate-limited)
- Wire `useAdInjection` for song-end ad checks
- Show toast when rate limit reached
- Update hero text: "Lean-Back Radio" instead of "Live Stations"

**`src/components/NowPlayingBar.tsx`**
- Remove: SkipForward, SkipBack buttons, station index ("Station 3/10"), RadioStation type
- Keep: Play/Pause, Volume, Close, Expand, Like
- Add: Song title + artist, mood name, thin progress bar (visual, no seeking), "Ad" badge with countdown
- Add: `pb-[env(safe-area-inset-bottom)]` for notched phones
- New props: `currentSong`, `progress` (0-1), `moodName`, `isAdPlaying`, `adTimeRemaining`

**`src/components/ExpandedPlayer.tsx`**
- Remove: SkipForward, SkipBack, ListMusic button, station list panel, station selection
- Keep: Play/Pause, Volume, Like, album art, "Similar Vibes" mood grid
- Add: Song title + artist, mood name, visual-only progress bar, ad overlay with countdown
- Larger tap targets (min 44x44px)

**`src/components/GenreCard.tsx`**
- Add `@media (hover: none)` to always show play button on touch devices
- Add `touch-action: manipulation` for faster taps

**`src/components/Header.tsx`**
- Add safe area padding: `pt-[env(safe-area-inset-top)]`
- Search placeholder: "Search moods..."

**`src/index.css`**
- Safe area insets for bottom bar
- `-webkit-tap-highlight-color: transparent` on interactive elements
- `touch-action: manipulation` globally

**`index.html`**
- `viewport-fit=cover` in viewport meta
- `<meta name="apple-mobile-web-app-capable" content="yes">`
- `<meta name="theme-color" content="#0a0a0f">`
- Title: "MoodRadio"

**`src/App.tsx`**
- Add `/premium` route

### Deleted Files

| File | Reason |
|------|--------|
| src/lib/radioApi.ts | Replaced by musicApi.ts |
| src/hooks/useRadio.ts | Replaced by useMusic.ts |
| src/components/RadioPlayer.tsx | Replaced by AudioPlayer.tsx |
| src/components/YouTubePlayer.tsx | No longer needed |
| src/lib/playlistApi.ts | No longer needed |
| src/hooks/usePlaylist.ts | No longer needed |
| supabase/functions/get-radio-stream/index.ts | Replaced by songs-api |
| supabase/functions/generate-playlist/index.ts | No longer needed |

---

## Part 4: Playback Flow

```text
User taps "Chill Vibes" mood
  --> Action count: 1/5 this hour
  --> loadPlaylist("Desi Lo-Fi / Bollywood Chill Beats")
  --> songs-api returns 30 random songs with signed GCS URLs
  --> Play song #1, preload song #2 as blob

Song #1 ends
  --> postMessage: SONG_ENDED (for external ad app)
  --> Wait 500ms for ad response
  --> Ad? Play ad, then song #2 | No ad? Play song #2 from blob
  --> Preload song #3

... songs #2-#30 play automatically (no actions consumed) ...

Song #30 ends
  --> Auto-fetch new 30 songs for same mood (NOT counted as action)
  --> Seamless transition to new batch song #1
  --> Repeat indefinitely until user changes mood

User presses Play while mid-batch (same mood)
  --> Action count: 2/5 this hour
  --> Reshuffle current 30-song list (no API call)
  --> Start playing a different song from reshuffled list

User selects a DIFFERENT mood
  --> Action count: 3/5 this hour
  --> Fetch 30 songs for new mood, start fresh

User hits 5 actions in an hour
  --> Toast: "Hourly limit reached. Music keeps playing!"
  --> Play/mood buttons disabled for remaining time
  --> Current playlist continues playing (auto-refetch still works)
  --> After oldest action ages past 1 hour, actions free up
```

---

## Part 5: Mobile and Web Readiness

| Feature | Implementation |
|---------|---------------|
| Safe area insets | `env(safe-area-inset-top/bottom)` on header and bottom bar |
| Touch-friendly buttons | `@media (hover: none)` always shows GenreCard play overlay |
| Faster taps | `touch-action: manipulation`, no 300ms tap delay |
| No tap highlight | `-webkit-tap-highlight-color: transparent` |
| PWA-ready meta tags | `viewport-fit=cover`, `apple-mobile-web-app-capable`, `theme-color` |
| Future native wrapper | Capacitor/WebView compatible -- no code changes needed |
| Responsive grid | 2-6 columns from 320px to 1920px+ |
| Data-saving preload | Only 1 song preloaded at a time as blob, old blobs revoked |
| Bottom bar on mobile | Full-width, touch-friendly, no hover dependencies |

---

## Part 6: Security -- No Keys in Code

| Component | Credential Method |
|-----------|-------------------|
| songs-api to Cloud SQL | Cloud Run Unix socket + env var for DB password (Cloud Run secrets) |
| songs-api to GCS | Workload Identity via `@google-cloud/storage` auto-discovery |
| Frontend to songs-api | Public CORS-restricted URL in `VITE_SONGS_API_URL` (not a secret) |
| Frontend to GCS | Time-limited signed URLs returned by songs-api |

---

## Implementation Order

1. Generate full `songs-api` source code for you to deploy on Cloud Run
2. Add `VITE_SONGS_API_URL` environment variable
3. Create `src/lib/musicApi.ts` (Song type + API call)
4. Create `src/hooks/useMusic.ts` (lean-back logic + rate limiter + auto-refetch)
5. Create `src/components/AudioPlayer.tsx` (hidden audio with blob preloading)
6. Create `src/hooks/useAdInjection.ts` (postMessage ad interface)
7. Update `src/pages/Index.tsx` (wire new music system, remove radio logic)
8. Update `src/components/NowPlayingBar.tsx` (remove skip buttons, add song info + progress)
9. Update `src/components/ExpandedPlayer.tsx` (remove skip/station UI, add song info)
10. Update `src/components/GenreCard.tsx` (touch-friendly play button)
11. Update `src/components/Header.tsx` (safe area padding)
12. Update `src/index.css` (safe areas, touch CSS)
13. Update `index.html` (PWA meta tags, viewport-fit)
14. Update `src/App.tsx` (add /premium route)
15. Create `src/pages/Premium.tsx`
16. Delete old files and edge functions
17. End-to-end testing

---

## Prerequisites Before Implementation

1. Deploy `songs-api` to Cloud Run (I will provide full source code upon approval)
2. Cloud SQL with `songs` table created and populated
3. GCS bucket with MP3 files matching `gcs_path` values
4. Service account with the three IAM roles
5. Share the deployed `songs-api` URL

