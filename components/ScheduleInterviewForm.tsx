"use client";

import { useActionState } from "react";
import { scheduleInterview } from "@/app/actions";
import type { ScheduleResult } from "@/lib/types";

// ── Helpers ──────────────────────────────────────────────────────────────────
const DURATIONS = [
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1.5 hours" },
];

function formatScheduledAt(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Min date = today in YYYY-MM-DD for the date input
function todayString(): string {
  return new Date().toISOString().split("T")[0];
}

// ── Field wrapper ─────────────────────────────────────────────────────────────
function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-white/60 uppercase tracking-wider">
        {label}
        {required && <span className="text-violet-400 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = `
  w-full bg-white/[0.04] border border-white/[0.1] rounded-xl
  px-4 py-2.5 text-sm text-white placeholder:text-white/25
  focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40
  transition-all duration-150
  [color-scheme:dark]
`;

// ── Initial state ─────────────────────────────────────────────────────────────
const initialState = {
  success: false,
  result: null as ScheduleResult | null,
  error: null as string | null,
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface ScheduleInterviewFormProps {
  applicationId: string;
  applicantName: string;
  jobTitle: string;
  company: string;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ScheduleInterviewForm({
  applicationId,
  applicantName,
  jobTitle,
  company,
}: ScheduleInterviewFormProps) {
  const [state, formAction, isPending] = useActionState(scheduleInterview, initialState);

  // ── Success card ─────────────────────────────────────────────────────────
  if (state.success && state.result) {
    const { meetingLink, scheduledAt, demo } = state.result;
    return (
      <div className="flex flex-col gap-5">
        {/* Success banner */}
        <div className="flex items-start gap-4 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-300">
              Interview Scheduled!
              {demo && <span className="ml-2 text-xs font-normal text-emerald-400/60">(demo mode)</span>}
            </p>
            <p className="text-xs text-white/45 mt-0.5">
              Application status updated to <span className="text-amber-400 font-medium">INTERVIEW_SCHEDULED</span>
            </p>
          </div>
        </div>

        {/* Details card */}
        <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Interview Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-white/35 mb-1">Candidate</p>
              <p className="text-white font-medium">{applicantName}</p>
            </div>
            <div>
              <p className="text-xs text-white/35 mb-1">Role</p>
              <p className="text-white/70">{jobTitle} · {company}</p>
            </div>
            <div>
              <p className="text-xs text-white/35 mb-1">Date & Time</p>
              <p className="text-white font-medium">{formatScheduledAt(scheduledAt)}</p>
            </div>
            <div>
              <p className="text-xs text-white/35 mb-1">Meeting Link</p>
              <a
                href={meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 text-xs font-mono break-all transition-colors"
              >
                {meetingLink}
              </a>
            </div>
          </div>

          {/* Copy link button */}
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(meetingLink)}
            className="flex items-center gap-2 text-xs font-medium text-white/50 hover:text-white/80 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy meeting link
          </button>
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="application_id" value={applicationId} />

      {/* Read-only candidate context */}
      <div className="flex items-start gap-4 p-4 rounded-xl bg-violet-500/8 border border-violet-500/20">
        <div className="w-9 h-9 shrink-0 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-sm font-bold text-white">
          {applicantName.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{applicantName}</p>
          <p className="text-xs text-white/45">{jobTitle} · {company}</p>
        </div>
      </div>

      {/* Date + Time row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Interview Date" required>
          <input
            type="date"
            name="date"
            required
            min={todayString()}
            className={inputCls}
          />
        </Field>

        <Field label="Start Time" required>
          <input
            type="time"
            name="time"
            required
            defaultValue="10:00"
            className={inputCls}
          />
        </Field>
      </div>

      {/* Duration + Interviewer row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Duration" required>
          <select name="duration" required defaultValue="60" className={inputCls}>
            {DURATIONS.map((d) => (
              <option key={d.value} value={d.value} className="bg-[#0f0f1a]">
                {d.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Interviewer Name">
          <input
            type="text"
            name="interviewer_name"
            placeholder="e.g. Sarah Connor"
            className={inputCls}
          />
        </Field>
      </div>

      {/* Notes */}
      <Field label="Notes for Candidate">
        <textarea
          name="notes"
          rows={3}
          placeholder="Topics to cover, technical rounds, dress code…"
          className={`${inputCls} resize-none`}
        />
      </Field>

      {/* Meeting link preview */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs">
        <svg className="w-4 h-4 text-violet-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        <span className="text-white/40">
          A <span className="text-violet-400 font-medium">meet.talentsync.io</span> link will be auto-generated on submit
        </span>
      </div>

      {/* Error */}
      {state.error && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          {state.error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="
          w-full py-3 px-4 rounded-xl font-semibold text-sm
          flex items-center justify-center gap-2
          bg-gradient-to-r from-violet-600 to-indigo-600 text-white
          shadow-lg shadow-violet-900/40
          hover:from-violet-500 hover:to-indigo-500 hover:-translate-y-0.5
          active:scale-[0.98]
          disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0
          transition-all duration-200
        "
      >
        {isPending ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Scheduling…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Schedule Interview & Generate Link
          </>
        )}
      </button>
    </form>
  );
}
