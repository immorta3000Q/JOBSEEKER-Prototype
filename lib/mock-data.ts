import type { JobPosting, ApplicationWithUser } from "@/lib/types";

// ---------------------------------------------------------------------------
// MOCK JOB POSTINGS
// ---------------------------------------------------------------------------
export const MOCK_JOB_POSTINGS: JobPosting[] = [
  {
    id: "1",
    title: "Senior Full-Stack Engineer",
    type: "Full-Time",
    description:
      "Build and scale our core product with a modern stack (Next.js, Supabase, TypeScript). You will work closely with the founding team and ship features that directly impact thousands of users.",
    company: "Nexus Labs",
    location: "Remote — Worldwide",
    salary_range: "$120k – $160k",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    title: "UI/UX Designer",
    type: "Freelance",
    description:
      "Design stunning, conversion-focused interfaces for a SaaS platform in the HR space. Figma proficiency required. Collaboration with engineers weekly.",
    company: "Craft & Code Co.",
    location: "Remote — US/EU",
    salary_range: "$80/hr",
    created_at: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Backend Engineer (Node.js)",
    type: "Contract",
    description:
      "3-month engagement to build a high-throughput event processing pipeline. Knowledge of Kafka, Redis, and PostgreSQL is essential.",
    company: "Streamline Systems",
    location: "Berlin, Germany (Hybrid)",
    salary_range: "$95/hr",
    created_at: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Product Manager",
    type: "Full-Time",
    description:
      "Lead roadmap prioritisation, coordinate cross-functional squads, and drive product strategy for our marketplace vertical.",
    company: "MarketPulse",
    location: "London, UK",
    salary_range: "£75k – £95k",
    created_at: new Date().toISOString(),
  },
  {
    id: "5",
    title: "DevOps / Platform Engineer",
    type: "Part-Time",
    description:
      "Maintain CI/CD pipelines, manage Kubernetes clusters on GCP, and improve observability. 20 hrs/week commitment.",
    company: "CloudCraft",
    location: "Remote — Global",
    salary_range: "$55/hr",
    created_at: new Date().toISOString(),
  },
  {
    id: "6",
    title: "Data Scientist",
    type: "Remote",
    description:
      "Develop predictive models for user behaviour, own the analytics stack, and present insights to leadership.",
    company: "Insight AI",
    location: "Remote — Global",
    salary_range: "$110k – $140k",
    created_at: new Date().toISOString(),
  },
];

// ---------------------------------------------------------------------------
// MOCK APPLICATIONS (joined with user + job data for HR dashboard)
// ---------------------------------------------------------------------------
export const MOCK_APPLICATIONS: ApplicationWithUser[] = [
  {
    id: "a1",
    status: "APPLIED",
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    job_id: "1",
    job_title: "Senior Full-Stack Engineer",
    job_company: "Nexus Labs",
    applicant_id: "u1",
    full_name: "Aria Patel",
    email: "aria.patel@example.com",
  },
  {
    id: "a2",
    status: "REVIEWING",
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    job_id: "1",
    job_title: "Senior Full-Stack Engineer",
    job_company: "Nexus Labs",
    applicant_id: "u2",
    full_name: "James Okafor",
    email: "jokafor@example.com",
  },
  {
    id: "a3",
    status: "INTERVIEW_SCHEDULED",
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    job_id: "2",
    job_title: "UI/UX Designer",
    job_company: "Craft & Code Co.",
    applicant_id: "u3",
    full_name: "Sofia Müller",
    email: "sofia.m@example.com",
  },
  {
    id: "a4",
    status: "HIRED",
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    job_id: "3",
    job_title: "Backend Engineer (Node.js)",
    job_company: "Streamline Systems",
    applicant_id: "u4",
    full_name: "Liam Chen",
    email: "liam.chen@example.com",
  },
  {
    id: "a5",
    status: "REJECTED",
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    job_id: "4",
    job_title: "Product Manager",
    job_company: "MarketPulse",
    applicant_id: "u5",
    full_name: "Nadia Russo",
    email: "nrusso@example.com",
  },
  {
    id: "a6",
    status: "APPLIED",
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    job_id: "5",
    job_title: "DevOps / Platform Engineer",
    job_company: "CloudCraft",
    applicant_id: "u6",
    full_name: "Ethan Nakamura",
    email: "e.nakamura@example.com",
  },
  {
    id: "a7",
    status: "REVIEWING",
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    job_id: "6",
    job_title: "Data Scientist",
    job_company: "Insight AI",
    applicant_id: "u7",
    full_name: "Priya Sharma",
    email: "priya.s@example.com",
  },
  {
    id: "a8",
    status: "INTERVIEW_SCHEDULED",
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    job_id: "2",
    job_title: "UI/UX Designer",
    job_company: "Craft & Code Co.",
    applicant_id: "u8",
    full_name: "Marcus Webb",
    email: "mwebb@example.com",
  },
];

// ---------------------------------------------------------------------------
// MOCK CHAT (rooms linked to Aria Patel's active applications)
// ---------------------------------------------------------------------------
import type { ChatRoom, ChatMessage } from "@/lib/types";

const U = { id: "u1", name: "Aria Patel" };

function msg(
  id: string,
  roomId: string,
  senderId: string,
  senderName: string,
  content: string,
  minutesAgo: number
): ChatMessage {
  return {
    id,
    room_id: roomId,
    sender_id: senderId,
    sender_name: senderName,
    profile_pic_url: null,
    content,
    created_at: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
    is_own: senderId === U.id,
  };
}

export const MOCK_CHAT_ROOMS: ChatRoom[] = [
  {
    id: "room1",
    application_id: "a1",
    name: "Nexus Labs",
    role: "Senior Full-Stack Engineer",
    last_message: "Are you available next week?",
    last_message_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    unread_count: 2,
  },
  {
    id: "room2",
    application_id: "a3",
    name: "Craft & Code Co.",
    role: "UI/UX Designer",
    last_message: "Your portfolio is impressive!",
    last_message_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    unread_count: 0,
  },
  {
    id: "room3",
    application_id: "a5",
    name: "MarketPulse",
    role: "Product Manager",
    last_message: "We'd like to move forward.",
    last_message_at: new Date(Date.now() - 130 * 60 * 1000).toISOString(),
    unread_count: 1,
  },
];

export const MOCK_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  room1: [
    msg("m1",  "room1", "hr1", "Sarah Connor",
      "Hi Aria! Thanks for applying to the Senior Full-Stack Engineer role at Nexus Labs 👋", 75),
    msg("m2",  "room1", U.id, U.name,
      "Thank you so much! I'm really excited about this opportunity — I've been following Nexus Labs for a while.", 73),
    msg("m3",  "room1", "hr1", "Sarah Connor",
      "Your GitHub profile and technical background look excellent. We'd love to do a technical interview round.", 60),
    msg("m4",  "room1", U.id, U.name,
      "That sounds amazing! I'm ready whenever you are. Happy to do a take-home, live coding, or whatever format works best for the team.", 55),
    msg("m5",  "room1", "hr1", "Sarah Connor",
      "We prefer a live walkthrough — 1 hour with two engineers. Are you available next week?", 2),
  ],
  room2: [
    msg("m6",  "room2", "hr2", "Marcus Webb",
      "Hello! We reviewed your portfolio and were blown away by the design system work. Very impressive.", 120),
    msg("m7",  "room2", U.id, U.name,
      "Thank you! I'd love to hear more about the project and the team.", 110),
    msg("m8",  "room2", "hr2", "Marcus Webb",
      "We're building a SaaS HR platform and need someone to own the design system from tokens to components. Your portfolio is impressive!", 25),
  ],
  room3: [
    msg("m9",  "room3", "hr3", "Emily Chang",
      "Hi Aria! We reviewed your application for the Product Manager role and would like to move forward.", 180),
    msg("m10", "room3", U.id, U.name,
      "That's wonderful news! I'm very interested. Would love to chat more about the team's roadmap and how I can contribute.", 170),
    msg("m11", "room3", "hr3", "Emily Chang",
      "We'd like to move forward with a 30-minute intro call. Does Thursday afternoon work?", 130),
  ],
};

