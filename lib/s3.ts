import { S3Client } from "@aws-sdk/client-s3";

let _s3: S3Client | null = null;

/**
 * Returns a lazy S3 client singleton.
 * Returns null when AWS credentials are not configured (demo mode).
 */
export function getS3Client(): S3Client | null {
  const region = process.env.AWS_REGION;
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  if (
    !region ||
    !accessKeyId ||
    !secretAccessKey ||
    accessKeyId === "your-access-key-id"
  ) {
    return null;
  }

  if (!_s3) {
    _s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  return _s3;
}

export const S3_BUCKET = process.env.AWS_S3_BUCKET_NAME ?? "";
export const AWS_REGION = process.env.AWS_REGION ?? "us-east-1";

/** Constructs the public HTTPS URL for an S3 object key. */
export function getPublicS3Url(key: string): string {
  return `https://${S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
}
