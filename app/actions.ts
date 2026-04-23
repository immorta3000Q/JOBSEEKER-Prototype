"use server";

import { getSupabaseClient } from "@/lib/supabase";
import { MOCK_JOB_POSTINGS, MOCK_APPLICATIONS, MOCK_CHAT_ROOMS, MOCK_CHAT_MESSAGES } from "@/lib/mock-data";
import type { JobPosting, ApplicationWithUser, ApplicationStatus, ScheduleResult, ChatRoom, ChatMessage } from "@/lib/types";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client, S3_BUCKET, getPublicS3Url } from "@/lib/s3";

// ---------------------------------------------------------------------------
// Fetch all job postings
// ---------------------------------------------------------------------------
export async function getJobPostings(): Promise<JobPosting[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return MOCK_JOB_POSTINGS;

  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("createdAt", { ascending: false });

  if (error) {
    console.error("[getJobPostings]", error.message);
    return MOCK_JOB_POSTINGS;
  }
  return (data as JobPosting[]) ?? [];
}

// ---------------------------------------------------------------------------
// Apply for a job
// ---------------------------------------------------------------------------
export async function applyToJob(
  _prevState: { success: boolean; error: string | null },
  formData: FormData
): Promise<{ success: boolean; error: string | null }> {
  const jobId = formData.get("job_id") as string;
  if (!jobId) return { success: false, error: "Missing job ID." };

  const supabase = getSupabaseClient();
  if (!supabase) {
    await new Promise((r) => setTimeout(r, 700));
    return { success: true, error: null };
  }

  const { error } = await supabase.from("applications").insert({
    jobId: jobId,
    status: "pending",
    appliedAt: new Date().toISOString(),
  });

  if (error) {
    console.error("[applyToJob]", error.message);
    return { success: false, error: error.message };
  }
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// HR Dashboard — fetch applications joined with users + job info
// ---------------------------------------------------------------------------
export async function getApplications(): Promise<ApplicationWithUser[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return MOCK_APPLICATIONS;

  // Assumes: applications.seekerId → users.id, applications.jobId → jobs.id
  const { data, error } = await supabase
    .from("applications")
    .select(`
      id,
      status,
      appliedAt,
      jobId,
      jobs ( title, company ),
      users ( id, name, email )
    `)
    .order("appliedAt", { ascending: false });

  if (error) {
    console.error("[getApplications]", error.message);
    return MOCK_APPLICATIONS;
  }

  // Flatten the joined rows
  return (data ?? []).map((row: Record<string, unknown>) => {
    const job = row.jobs as { title: string; company: string } | null;
    const user = row.users as { id: string; name: string; email: string } | null;
    return {
      id: row.id as string,
      status: row.status as ApplicationStatus,
      created_at: row.appliedAt as string,
      job_id: row.jobId as string,
      job_title: job?.title ?? "—",
      job_company: job?.company ?? "—",
      applicant_id: user?.id ?? "",
      full_name: user?.name ?? "Unknown",
      email: user?.email ?? "—",
    };
  });
}

// ---------------------------------------------------------------------------
// Resume Upload — get a presigned URL for S3
// ---------------------------------------------------------------------------
export async function getResumeUploadUrl(
  filename: string,
  contentType: string,
  userId: string
): Promise<{ presignedUrl: string; publicUrl: string; key: string; demo: boolean; error: string | null }> {
  try {
    if (!filename || !contentType || !userId) {
      return { presignedUrl: "", publicUrl: "", key: "", demo: false, error: "Missing required fields." };
    }

    const s3 = getS3Client();
    const ext = filename.split(".").pop();
    const key = `resumes/${userId}/${crypto.randomUUID()}.${ext}`;

    // ── Demo mode (no AWS creds) ─────────────────────────────────────────────
    if (!s3 || !S3_BUCKET) {
      const fakePublicUrl = `https://demo-bucket.s3.us-east-1.amazonaws.com/${key}`;
      return {
        presignedUrl: "/api/upload-url/demo", // The existing demo endpoint still works for simulation
        publicUrl: fakePublicUrl,
        key,
        demo: true,
        error: null,
      };
    }

    // ── Real mode ────────────────────────────────────────────────────────────
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      ContentType: contentType,
    });

    const presignedUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    const publicUrl = getPublicS3Url(key);

    return { presignedUrl, publicUrl, key, demo: false, error: null };
  } catch (err) {
    console.error("[getResumeUploadUrl]", err);
    return { presignedUrl: "", publicUrl: "", key: "", demo: false, error: "Internal server error." };
  }
}

// ---------------------------------------------------------------------------
// Resume Upload — update profiles.resume_url for the current user
// ---------------------------------------------------------------------------
export async function updateResumeUrl(
  userId: string,
  resumeUrl: string
): Promise<{ success: boolean; error: string | null }> {
  if (!userId || !resumeUrl) {
    return { success: false, error: "Missing userId or resumeUrl." };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    // Demo mode
    await new Promise((r) => setTimeout(r, 300));
    return { success: true, error: null };
  }

  const { error } = await supabase
    .from("users")
    .update({ resumeUrl })
    .eq("id", userId);

  if (error) {
    console.error("[updateResumeUrl]", error.message);
    return { success: false, error: error.message };
  }
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// HR Dashboard — update application status
// ---------------------------------------------------------------------------
export async function updateApplicationStatus(
  _prevState: { success: boolean; error: string | null },
  formData: FormData
): Promise<{ success: boolean; error: string | null }> {
  const applicationId = formData.get("application_id") as string;
  const newStatus = formData.get("status") as ApplicationStatus;

  if (!applicationId || !newStatus) {
    return { success: false, error: "Missing application ID or status." };
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    // Demo mode — simulate latency, confirm success
    await new Promise((r) => setTimeout(r, 400));
    return { success: true, error: null };
  }

  const { error } = await supabase
    .from("applications")
    .update({ status: newStatus })
    .eq("id", applicationId);

  if (error) {
    console.error("[updateApplicationStatus]", error.message);
    return { success: false, error: error.message };
  }
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Interview Scheduler — create interview record + update application status
// ---------------------------------------------------------------------------

/** Generates a branded mock meeting link with a random 10-char hex token */
function generateMeetingLink(): string {
  const token = Array.from(
    { length: 10 },
    () => Math.floor(Math.random() * 16).toString(16)
  ).join("");
  return `https://meet.talentsync.io/${token}`;
}

export async function scheduleInterview(
  _prevState: { success: boolean; result: ScheduleResult | null; error: string | null },
  formData: FormData
): Promise<{ success: boolean; result: ScheduleResult | null; error: string | null }> {
  const applicationId   = formData.get("application_id") as string;
  const date            = formData.get("date") as string;           // YYYY-MM-DD
  const time            = formData.get("time") as string;           // HH:MM
  const interviewerName = (formData.get("interviewer_name") as string) || undefined;
  const durationStr     = formData.get("duration") as string;
  const notes           = (formData.get("notes") as string) || undefined;

  if (!applicationId || !date || !time || !durationStr) {
    return { success: false, result: null, error: "Please fill in all required fields." };
  }

  const scheduledAt      = new Date(`${date}T${time}:00`).toISOString();
  const durationMinutes  = parseInt(durationStr, 10);
  const meetingLink      = generateMeetingLink();
  const interviewId      = crypto.randomUUID();

  const supabase = getSupabaseClient();

  // ── Demo mode ─────────────────────────────────────────────────────────────
  if (!supabase) {
    await new Promise((r) => setTimeout(r, 800));
    return {
      success: true,
      result: { interviewId, meetingLink, scheduledAt, demo: true },
      error: null,
    };
  }

  // ── Step 1: Insert into interviews table ──────────────────────────────────
  const { error: insertError } = await supabase.from("interviews").insert({
    id: interviewId,
    application_id: applicationId,
    scheduled_at: scheduledAt,
    meeting_link: meetingLink,
    interviewer_name: interviewerName,
    duration_minutes: durationMinutes,
    notes,
    created_at: new Date().toISOString(),
  });

  if (insertError) {
    console.error("[scheduleInterview] insert error:", insertError.message);
    return { success: false, result: null, error: insertError.message };
  }

  // ── Step 2: Update application status → INTERVIEW_SCHEDULED ──────────────
  const { error: updateError } = await supabase
    .from("applications")
    .update({ status: "INTERVIEW_SCHEDULED" })
    .eq("id", applicationId);

  if (updateError) {
    console.error("[scheduleInterview] status update error:", updateError.message);
    // Not fatal — interview was created; just report the warning
    return {
      success: true,
      result: { interviewId, meetingLink, scheduledAt, demo: false },
      error: `Interview created but status update failed: ${updateError.message}`,
    };
  }

  // ── Step 3: Create a Chat Room for this candidate if it doesn't exist ──────
  // Fetch job title and company to name the room
  const { data: appData } = await supabase
    .from("applications")
    .select("jobs(title, company)")
    .eq("id", applicationId)
    .single();

  if (appData) {
    const jobList = appData.jobs as unknown as { title: string; company: string }[];
    const job = jobList?.[0] ?? null;
    await supabase.from("chat_rooms").upsert({
      id: applicationId, // simplify by linking 1:1 with application for demo
      application_id: applicationId,
      name: job?.company ?? "Hiring Team",
      role: job?.title ?? "Position",
      unread_count: 0,
      created_at: new Date().toISOString(),
    }, { onConflict: 'application_id' });
  }

  return {
    success: true,
    result: { interviewId, meetingLink, scheduledAt, demo: false },
    error: null,
  };
}

// ── Chat Actions ─────────────────────────────────────────────────────────────

export async function getChatRooms(userId: string): Promise<ChatRoom[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return MOCK_CHAT_ROOMS;

  const { data, error } = await supabase
    .from("chat_rooms")
    .select("*")
    .order("last_message_at", { ascending: false });

  if (error) {
    console.error("[getChatRooms]", error.message);
    return MOCK_CHAT_ROOMS;
  }
  return (data as ChatRoom[]) ?? [];
}

export async function getChatMessages(roomId: string, userId: string): Promise<ChatMessage[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return MOCK_CHAT_MESSAGES[roomId] || [];

  const { data, error } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[getChatMessages]", error.message);
    return MOCK_CHAT_MESSAGES[roomId] || [];
  }

  return (data ?? []).map((m: any) => ({
    ...m,
    is_own: m.sender_id === userId
  }));
}

export async function sendMessage(roomId: string, userId: string, content: string): Promise<{ success: boolean; error: string | null }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    // Demo mode: just return success
    return { success: true, error: null };
  }

  const { error } = await supabase.from("chat_messages").insert({
    room_id: roomId,
    sender_id: userId,
    sender_name: "You", // In a real app, fetch from profile
    content,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error("[sendMessage]", error.message);
    return { success: false, error: error.message };
  }

  // Update room's last message info
  await supabase.from("chat_rooms").update({
    last_message: content,
    last_message_at: new Date().toISOString()
  }).eq("id", roomId);

  return { success: true, error: null };
}

