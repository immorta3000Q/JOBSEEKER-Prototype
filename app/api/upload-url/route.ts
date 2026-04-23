import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client, S3_BUCKET, getPublicS3Url } from "@/lib/s3";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { filename, contentType, userId } = await req.json();

    if (!filename || !contentType || !userId) {
      return NextResponse.json(
        { error: "Missing filename, contentType, or userId." },
        { status: 400 }
      );
    }

    // Validate: only PDF/Word docs for resumes
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(contentType)) {
      return NextResponse.json(
        { error: "Only PDF and Word documents are accepted." },
        { status: 415 }
      );
    }

    const s3 = getS3Client();
    const ext = filename.split(".").pop();
    const key = `resumes/${userId}/${randomUUID()}.${ext}`;

    // ── Demo mode (no AWS creds) ───────────────────────────────────────────
    if (!s3 || !S3_BUCKET) {
      // Return a fake presigned URL so the component can simulate the full flow
      const fakePublicUrl = `https://demo-bucket.s3.us-east-1.amazonaws.com/${key}`;
      return NextResponse.json({
        presignedUrl: `/api/upload-url/demo`,
        publicUrl: fakePublicUrl,
        key,
        demo: true,
      });
    }

    // ── Real mode ─────────────────────────────────────────────────────────
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      ContentType: contentType,
      // Optional: make the object publicly readable
      // ACL: "public-read",
    });

    const presignedUrl = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 min TTL
    const publicUrl = getPublicS3Url(key);

    return NextResponse.json({ presignedUrl, publicUrl, key, demo: false });
  } catch (err) {
    console.error("[upload-url]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

// Demo endpoint used in mock mode — accepts any PUT and returns 200
export async function PUT() {
  return new NextResponse(null, { status: 200 });
}
