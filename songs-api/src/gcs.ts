import { Storage } from "@google-cloud/storage";

// Uses Workload Identity automatically on Cloud Run — no JSON key file needed.
// IAM roles required on the service account:
//   - roles/storage.objectViewer
//   - roles/iam.serviceAccountTokenCreator
const storage = new Storage();

const BUCKET_NAME = process.env.GCS_BUCKET_NAME || "moodradio-songs";
const URL_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

export const getSignedUrl = async (gcsPath: string): Promise<string> => {
  const [url] = await storage
    .bucket(BUCKET_NAME)
    .file(gcsPath)
    .getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + URL_EXPIRY_MS,
    });
  return url;
};
