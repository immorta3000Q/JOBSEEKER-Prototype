"use client";

import { useActionState, useEffect, useRef } from "react";
import { applyToJob } from "@/app/actions";

interface ApplyButtonProps {
  jobId: string;
}

const initialState = { success: false, error: null as string | null };

export default function ApplyButton({ jobId }: ApplyButtonProps) {
  const [state, formAction, isPending] = useActionState(applyToJob, initialState);
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  if (state.success) {
    return (
      <div className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold transition-all duration-300">
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          strokeWidth="2.5"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        Applied Successfully
      </div>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="job_id" value={jobId} />
      {state.error && (
        <p className="text-xs text-red-400 mb-2 px-1">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="
          relative w-full py-2.5 px-4 rounded-xl font-semibold text-sm
          bg-gradient-to-r from-violet-600 to-indigo-600
          text-white shadow-lg shadow-violet-900/40
          hover:from-violet-500 hover:to-indigo-500
          hover:shadow-violet-800/50 hover:-translate-y-0.5
          active:scale-[0.98]
          disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0
          transition-all duration-200 ease-out
          flex items-center justify-center gap-2
        "
      >
        {isPending ? (
          <>
            <svg
              className="w-4 h-4 animate-spin"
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
            Submitting…
          </>
        ) : (
          <>
            Apply Now
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </>
        )}
      </button>
    </form>
  );
}
