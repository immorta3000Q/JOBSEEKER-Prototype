import ScheduleInterviewForm from "@/components/ScheduleInterviewForm";
import { MOCK_APPLICATIONS } from "@/lib/mock-data";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Schedule Interview — HR Dashboard",
};

interface SchedulePageProps {
  searchParams: Promise<{ applicationId?: string; name?: string; job?: string; company?: string }>;
}

export default async function SchedulePage({ searchParams }: SchedulePageProps) {
  const params = await searchParams;

  // Resolve params — fall back to first mock application for demo
  const applicationId = params.applicationId ?? MOCK_APPLICATIONS[0].id;
  const applicantName = params.name         ?? MOCK_APPLICATIONS[0].full_name;
  const jobTitle      = params.job          ?? MOCK_APPLICATIONS[0].job_title;
  const company       = params.company      ?? MOCK_APPLICATIONS[0].job_company;

  return (
    <main className="min-h-screen">
      {/* ── Header ──────────────────────────────────────────────── */}
      <header className="relative overflow-hidden border-b border-white/[0.07]">
        <div className="pointer-events-none absolute -top-28 right-0 w-[360px] h-[360px] rounded-full bg-amber-600/10 blur-[100px]" />
        <div className="pointer-events-none absolute -top-20 -left-16 w-[260px] h-[260px] rounded-full bg-violet-700/10 blur-[80px]" />

        <div className="relative max-w-3xl mx-auto px-6 py-12">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-white/35 mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white/60 transition-colors">Job Board</Link>
            <span>/</span>
            <Link href="/dashboard" className="hover:text-white/60 transition-colors">HR Dashboard</Link>
            <span>/</span>
            <span className="text-white/55">Schedule Interview</span>
          </nav>

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1 mb-4">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Interview Scheduler
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Schedule an{" "}
            <span className="bg-gradient-to-r from-amber-400 to-violet-400 bg-clip-text text-transparent">
              Interview
            </span>
          </h1>
          <p className="text-white/45 text-sm mt-2 max-w-lg leading-relaxed">
            Pick a date and time. A unique meeting link will be generated automatically
            and the application status will update to <span className="text-amber-400 font-medium">INTERVIEW_SCHEDULED</span>.
          </p>
        </div>
      </header>

      {/* ── Form card ───────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-6 py-10">
        <div className="bg-[#0f0f1a] border border-white/[0.07] rounded-2xl p-7 sm:p-8">
          <ScheduleInterviewForm
            applicationId={applicationId}
            applicantName={applicantName}
            jobTitle={jobTitle}
            company={company}
          />
        </div>

        <div className="mt-4 flex justify-center">
          <Link
            href="/dashboard"
            className="text-xs text-white/30 hover:text-white/55 transition-colors flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
