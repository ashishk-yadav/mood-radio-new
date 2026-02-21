

# Updated Plan: Lean-Back Radio Streaming

## Core UX Change

Remove all skip/next/previous controls. The user experience is simple:

1. User selects a mood -- 30 random songs load and start playing automatically
2. Songs play one after another with no user intervention (lean-back radio)
3. If user presses Play again on the same mood -- playlist refreshes with a new random set of 30 songs
4. When all 30 songs are exhausted -- automatically fetch a new batch of 30 for the current mood
5. Only controls available: Play/Pause, Volume, and mood selection

---

## Architecture (unchanged from previous plan)

- **Audio files**: Google Cloud Storage (MP3s organized by language/genre)
- **Song metadata**: Google Cloud SQL (PostgreSQL)
- **Frontend**: Google Cloud Run (Docker + Nginx, existing setup)
- **Backend functions**: Lovable Cloud Edge Functions (get-songs, Stripe functions)
- **Ad injection**: External app via postMessage interface (no ad logic in this app)

---

## Secrets Required

| Secret | Purpose |
|--------|---------|
| GCS_BUCKET_NAME | GCS bucket name |
| GCS_SERVICE_ACCOUNT_KEY | Service account JSON with read access |
| CLOUD_SQL_CONNECTION_STRING | PostgreSQL connection URL for Cloud SQL |

---

## Cloud SQL Table

Same as previous plan -- `songs` table with moods GIN index. Created externally in Cloud SQL.

```text
songs (
  id uuid PK,
  title text,
  artist text,
  album text,
  language text,
  gcs_path text,
  moods text[],          -- GIN indexed
  duration_seconds int,
  cover_image_url text,
  is_active boolean,
  play_count int,
  created_at timestamptz
)
```

---

## Edge Function: `get-songs`

- Input: `{ mood: string, language?: string }`
- Queries Cloud SQL: `SELECT * FROM songs WHERE $1 = ANY(moods) AND is_active = true ORDER BY RANDOM() LIMIT 30`
- Generates signed GCS URLs (1-hour expiry)
- Returns 30 songs with metadata + streaming URLs

---

## Frontend: New Files

### `src/lib/musicApi.ts`
- `Song` type (title, artist, album, duration, streamUrl, coverImageUrl)
- `getSongsByMood(mood)` -- calls `get-songs` edge function

### `src/hooks/useMusic.ts`
Core lean-back logic:
- `loadPlaylist(mood)` -- fetches 30 songs, shuffles, starts from index 0
- If same mood is selected again: re-fetches a fresh batch of 30 (not shuffle of existing)
- `onSongEnd` triggers `advanceToNext()`:
  - If songs remain in current batch -- play next
  - If batch exhausted -- automatically call `loadPlaylist(currentMood)` for a fresh 30
- No `nextSong()` or `previousSong()` exposed (lean-back, no user skip)
- Exposes: `currentSong`, `isLoading`, `currentMood`, `playlist`, `currentIndex`

### `src/components/AudioPlayer.tsx`
- Hidden HTML5 `<audio>` element
- Smart preloading: fetch next song as blob while current plays
- `onEnded` callback -- tells `useMusic` to advance (or triggers ad check first)
- Progress tracking via ref: `currentTime`, `duration`
- Ref methods: `play()`, `pause()`, `setVolume()`, `playAdUrl(url)` (for external ad app)
- No skip/seek controls exposed

### `src/hooks/useAdInjection.ts`
- On song end, fires `window.postMessage({ type: 'SONG_ENDED', songIndex, mood })`
- External app can respond with `window.postMessage({ type: 'PLAY_AD', adUrl, duration })`
- If no response within 500ms, next song plays automatically
- Exposes `isAdPlaying`, `adTimeRemaining` for UI display
- The music app contains zero ad selection logic -- fully controlled externally

### `src/pages/Premium.tsx`
- Placeholder page with "Premium coming soon"

---

## Frontend: Modified Files

### `src/pages/Index.tsx`
- Replace `useRadio` with `useMusic`
- Replace `RadioPlayer` with `AudioPlayer`
- `handleGenreClick` calls `loadPlaylist(genre.mood)` -- always fetches fresh 30 songs
- Remove all next/previous/select station logic
- Wire `useAdInjection` hook

### `src/components/NowPlayingBar.tsx`
**Removed**: SkipForward, SkipBack buttons, station index display ("Station 3/10")
**Kept**: Play/Pause button, Volume slider, Close button, expand button
**Changed**:
- Show song title + artist (not station name)
- Show mood name (e.g., "Chill Vibes") instead of station count
- Progress indicator for current song (thin bar or time display)
- When ad is playing: show "Ad" badge with countdown, disable pause

### `src/components/ExpandedPlayer.tsx`
**Removed**: SkipForward, SkipBack buttons, station list view, station selection
**Kept**: Play/Pause, Volume, Like, album art, Related Moods
**Changed**:
- Show current song title + artist
- Show mood name instead of "Station X of Y"
- Remove ListMusic button and station list panel entirely
- Progress bar (visual only, no seeking -- lean-back)
- When ad plays: overlay with ad info and countdown
- "Similar Vibes" section stays for mood switching

### `src/components/Header.tsx`
- Safe area padding for notched devices
- Search placeholder: "Search moods..."

### `src/components/GenreCard.tsx`
- Always show play button on touch devices (not hover-only)

### `src/index.css`
- Safe area insets for bottom bar
- Touch-friendly CSS (`-webkit-tap-highlight-color`, `touch-action: manipulation`)

### `index.html`
- PWA meta tags, `viewport-fit=cover`

### `src/App.tsx`
- Add `/premium` route

---

## Frontend: Deleted Files

| File | Reason |
|------|--------|
| `src/lib/radioApi.ts` | Replaced by musicApi.ts |
| `src/hooks/useRadio.ts` | Replaced by useMusic.ts |
| `src/components/RadioPlayer.tsx` | Replaced by AudioPlayer.tsx |
| `src/components/YouTubePlayer.tsx` | No longer needed |
| `src/lib/playlistApi.ts` | No longer needed |
| `src/hooks/usePlaylist.ts` | No longer needed |

Edge function `get-radio-stream` deleted, replaced by `get-songs`.

---

## Playback Flow (Lean-Back)

```text
User taps "Chill Vibes" mood
    |
    v
loadPlaylist("chill-vibes")
    |
    +--> Edge function returns 30 random songs
    +--> Shuffle order, start playing song #1
    +--> Preload song #2 as blob in background
    |
Song #1 ends
    |
    +--> postMessage: SONG_ENDED (for external ad app)
    +--> Wait 500ms for ad response
    |       |
    |       +--> Ad received? Play ad, then song #2
    |       +--> No ad? Play song #2 immediately (from blob cache)
    |
    +--> Begin preloading song #3
    |
    ... continues ...
    |
Song #30 ends
    |
    +--> Auto-fetch new batch of 30 for current mood
    +--> Seamless transition to song #1 of new batch

User taps same mood again (while playing)
    |
    +--> Fetch fresh 30 songs, restart from #1
```

---

## Concurrency (5,000+ users)

| Layer | Scaling |
|-------|---------|
| Cloud Run | Static SPA, auto-scales, trivial load |
| Edge Functions | Stateless, ~200ms per call. Only called every 30 songs (~105 min). 5,000 users = ~48 calls/minute at steady state |
| Cloud SQL | GIN-indexed query, ~5ms each. Connection pooling recommended |
| GCS | Designed for millions of concurrent downloads. Audio streams directly browser-to-GCS |
| During playback | Zero backend load. All streaming is GCS-direct |

---

## Implementation Order

1. Collect secrets (GCS bucket, service account key, Cloud SQL connection string)
2. Build `get-songs` edge function
3. Delete `get-radio-stream` edge function
4. Create `musicApi.ts` and `useMusic.ts` (lean-back logic with auto-refresh)
5. Create `AudioPlayer.tsx` with preloading
6. Create `useAdInjection.ts` (postMessage interface)
7. Update `Index.tsx` -- wire new music system
8. Update `NowPlayingBar.tsx` -- remove skip buttons, show song info
9. Update `ExpandedPlayer.tsx` -- remove skip/station controls, show song info
10. Update `GenreCard.tsx` -- touch-friendly play button
11. Mobile optimizations (safe areas, PWA meta)
12. Delete old files (RadioPlayer, radioApi, useRadio, YouTubePlayer, playlistApi, usePlaylist)
13. Add `/premium` route placeholder

---

## What You Need to Provide

1. **GCS Bucket Name**
2. **GCS Service Account JSON Key** (with read access)
3. **Cloud SQL Connection String**
4. Songs uploaded to GCS + metadata in Cloud SQL `songs` table
