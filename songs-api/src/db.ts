import { Pool } from "pg";
import { SongRow } from "./types";

// Cloud Run connects to Cloud SQL via Unix socket automatically
// Set these env vars in Cloud Run service config:
//   DB_NAME, DB_USER, DB_PASSWORD, INSTANCE_CONNECTION_NAME
const pool = new Pool({
  host: process.env.DB_HOST || `/cloudsql/${process.env.INSTANCE_CONNECTION_NAME}`,
  database: process.env.DB_NAME || "moodradio",
  user: process.env.DB_USER || "moodradio",
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || "5432"),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export const getSongsByMood = async (
  mood: string,
  language?: string,
  limit: number = 30
): Promise<SongRow[]> => {
  const query = language
    ? `SELECT id, title, artist, album, language, gcs_path, duration_seconds, cover_image_url
       FROM songs
       WHERE $1 = ANY(moods) AND is_active = true AND language = $3
       ORDER BY RANDOM()
       LIMIT $2`
    : `SELECT id, title, artist, album, language, gcs_path, duration_seconds, cover_image_url
       FROM songs
       WHERE $1 = ANY(moods) AND is_active = true
       ORDER BY RANDOM()
       LIMIT $2`;

  const params = language ? [mood, limit, language] : [mood, limit];
  const result = await pool.query<SongRow>(query, params);
  return result.rows;
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
};
