"use client";

import { useActionState, useOptimistic, startTransition } from "react";
import { updateApplicationStatus } from "@/app/actions";
import type { ApplicationStatus } from "@/lib/types";

const STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: "APPLIED", label: "Applied" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
  { value: "REJECTED", label: "Rejected" },
  { value: "HIRED", label: "Hired" },
];

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  APPLIED: "bg-sky-500/15 text-sky-300 border-sky-500/25",
  REVIEWING: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  INTERVIEW_SCHEDULED: "bg-amber-500/15 text-amber-300 border-amber-500/25",
  REJECTED: "bg-red-500/15 text-red-400 border-red-500/25",
  HIRED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
};

interface StatusDropdownProps {
  applicationId: string;
  currentStatus: ApplicationStatus;
}

const initialState = { success: false, error: null as string | null };

export default function StatusDropdown({
  applicationId,
  currentStatus,
}: StatusDropdownProps) {
  const [, formAction, isPending] = useActionState(
    updateApplicationStatus,
    initialState
  );

  const [optimisticStatus, setOptimisticStatus] = useOptimistic(currentStatus);

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as ApplicationStatus;
    startTransition(() => {
      setOptimisticStatus(newStatus);
      const fd = new FormData();
      fd.append("application_id", applicationId);
      fd.append("status", newStatus);
      formAction(fd);
    });
  }

  return (
    <div className="relative">
      <select
        value={optimisticStatus}
        onChange={handleChange}
        disabled={isPending}
        className={`
          appearance-none w-full pl-3 pr-8 py-1.5 rounded-lg text-xs font-semibold
          border cursor-pointer transition-all duration-150 outline-none
          disabled:opacity-60 disabled:cursor-not-allowed
          focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50
          bg-transparent
          ${STATUS_STYLES[optimisticStatus]}
        `}
      >
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value} className="bg-[#0f0f1a] text-white">
            {s.label}
          </option>
        ))}
      </select>

      {/* Chevron icon */}
      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
        {isPending ? (
          <svg
            className="w-3 h-3 animate-spin text-current opacity-70"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          <svg
            className="w-3 h-3 text-current opacity-60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </div>
    </div>
  );
}
