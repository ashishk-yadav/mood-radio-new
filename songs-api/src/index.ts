import express from "express";
import cors from "cors";
import { getSongsByMood, healthCheck } from "./db";
import { getSignedUrl } from "./gcs";
import { GetSongsRequest, SongResponse } from "./types";

const app = express();
const PORT = parseInt(process.env.PORT || "8080");

// CORS — restrict to your frontend domain in production
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "*").split(",");
app.use(
  cors({
    origin: ALLOWED_ORIGINS[0] === "*" ? "*" : ALLOWED_ORIGINS,
    methods: ["POST", "GET"],
  })
);
app.use(express.json());

// Health check
app.get("/health", async (_req, res) => {
  const dbOk = await healthCheck();
  res.status(dbOk ? 200 : 503).json({ status: dbOk ? "ok" : "db_error" });
});

// Main endpoint
app.post("/get-songs", async (req, res) => {
  try {
    const { mood, language, limit = 30 }: GetSongsRequest = req.body;

    if (!mood || typeof mood !== "string") {
      res.status(400).json({ success: false, error: "mood is required" });
      return;
    }

    const clampedLimit = Math.min(Math.max(1, limit), 50);
    const rows = await getSongsByMood(mood, language, clampedLimit);

    // Generate signed URLs in parallel
    const songs: SongResponse[] = await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        title: row.title,
        artist: row.artist,
        album: row.album,
        durationSeconds: row.duration_seconds,
        streamUrl: await getSignedUrl(row.gcs_path),
        coverImageUrl: row.cover_image_url,
      }))
    );

    res.json({ success: true, mood, songs, count: songs.length });
  } catch (error) {
    console.error("Error in /get-songs:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`songs-api listening on port ${PORT}`);
});
