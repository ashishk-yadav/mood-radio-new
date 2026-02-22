export interface SongRow {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  language: string;
  gcs_path: string;
  duration_seconds: number;
  cover_image_url: string | null;
}

export interface SongResponse {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  durationSeconds: number;
  streamUrl: string;
  coverImageUrl: string | null;
}

export interface GetSongsRequest {
  mood: string;
  language?: string;
  limit?: number;
}

export interface GetSongsResponseBody {
  success: boolean;
  mood: string;
  songs: SongResponse[];
  count: number;
}
