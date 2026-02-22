# songs-api Deployment Guide

## Prerequisites

1. Google Cloud project with billing enabled
2. `gcloud` CLI installed and authenticated
3. Cloud SQL (PostgreSQL) instance created
4. GCS bucket with MP3 files uploaded

---

## Part 2: Create the Cloud SQL Table

Connect to your Cloud SQL instance and run:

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

CREATE INDEX idx_songs_moods ON songs USING GIN (moods);
CREATE INDEX idx_songs_active ON songs (is_active) WHERE is_active = true;
```

### Insert sample data

```sql
INSERT INTO songs (title, artist, album, language, gcs_path, moods, duration_seconds) VALUES
('Tum Hi Ho', 'Arijit Singh', 'Aashiqui 2', 'hindi', 'songs/tum-hi-ho.mp3', ARRAY['romantic', 'chill'], 261),
('Kun Faya Kun', 'A.R. Rahman', 'Rockstar', 'hindi', 'songs/kun-faya-kun.mp3', ARRAY['devotional', 'chill', 'peaceful'], 457),
('Bekhayali', 'Sachet Tandon', 'Kabir Singh', 'hindi', 'songs/bekhayali.mp3', ARRAY['sad', 'intense'], 376);
```

---

## Part 1: Deploy songs-api to Cloud Run

### Step 1: Set variables

```bash
export PROJECT_ID=your-gcp-project-id
export REGION=asia-south1
export SERVICE_NAME=songs-api
export INSTANCE_CONNECTION_NAME=$PROJECT_ID:$REGION:your-instance-name
export GCS_BUCKET_NAME=your-bucket-name
```

### Step 2: Create a service account

```bash
gcloud iam service-accounts create songs-api-sa \
  --display-name="Songs API Service Account"

# Grant Cloud SQL access
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:songs-api-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

# Grant GCS read access
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:songs-api-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.objectViewer"

# Grant signed URL generation (no key file needed)
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:songs-api-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountTokenCreator"
```

### Step 3: Build and deploy

```bash
cd songs-api

gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --region $REGION \
  --service-account songs-api-sa@$PROJECT_ID.iam.gserviceaccount.com \
  --add-cloudsql-instances $INSTANCE_CONNECTION_NAME \
  --set-env-vars "INSTANCE_CONNECTION_NAME=$INSTANCE_CONNECTION_NAME,DB_NAME=moodradio,DB_USER=moodradio,DB_PASSWORD=YOUR_DB_PASSWORD,GCS_BUCKET_NAME=$GCS_BUCKET_NAME,ALLOWED_ORIGINS=https://mood-radio.lovable.app" \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 10 \
  --memory 256Mi \
  --cpu 1
```

### Step 4: Test

```bash
curl -X POST https://YOUR_SERVICE_URL/get-songs \
  -H "Content-Type: application/json" \
  -d '{"mood": "chill", "limit": 5}'
```

### Step 5: Set VITE_SONGS_API_URL in Lovable

Once deployed, add `VITE_SONGS_API_URL` as a secret in Lovable with the Cloud Run URL (e.g., `https://songs-api-xxxxx-el.a.run.app`).
