export type JobType = "Full-Time" | "Part-Time" | "Contract" | "Remote" | "Freelance";

export type ApplicationStatus =
  | "APPLIED"
  | "REVIEWING"
  | "INTERVIEW_SCHEDULED"
  | "REJECTED"
  | "HIRED";

export interface JobPosting {
  id: string;
  title: string;
  type: JobType;
  description: string;
  company: string;
  location: string;
  salary_range?: string;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  applicant_name?: string;
  applicant_email?: string;
  status: ApplicationStatus;
  created_at: string;
}

// Joined type for the HR dashboard (application + user + job title)
export interface ApplicationWithUser {
  id: string;
  status: ApplicationStatus;
  created_at: string;
  job_id: string;
  job_title: string;
  job_company: string;
  applicant_id: string;
  full_name: string;
  email: string;
}

export interface Interview {
  id: string;
  application_id: string;
  scheduled_at: string;      // ISO timestamp
  meeting_link: string;
  interviewer_name?: string;
  duration_minutes: number;
  notes?: string;
  created_at: string;
}

// What the scheduler form returns on success
export interface ScheduleResult {
  interviewId: string;
  meetingLink: string;
  scheduledAt: string;
  demo: boolean;
}

// ── Chat ─────────────────────────────────────────────────────────────────────

export interface ChatRoom {
  id: string;
  application_id: string;
  /** Display name — typically the company name */
  name: string;
  /** Role / job title for subtitle */
  role: string;
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  sender_name: string;
  profile_pic_url: string | null;
  content: string;
  created_at: string;
  /** Client-side derived — true when sender is the logged-in user */
  is_own: boolean;
}


