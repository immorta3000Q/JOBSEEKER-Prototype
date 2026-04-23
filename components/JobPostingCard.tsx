import type { JobPosting, JobType } from "@/lib/types";
import ApplyButton from "@/components/ApplyButton";

// ── Type badge colours ──────────────────────────────────────────────────────
const TYPE_CONFIG: Record<
  JobType,
  { label: string; bg: string; text: string; dot: string }
> = {
  "Full-Time": {
    label: "Full-Time",
    bg: "bg-violet-500/10",
    text: "text-violet-300",
    dot: "bg-violet-400",
  },
  "Part-Time": {
    label: "Part-Time",
    bg: "bg-sky-500/10",
    text: "text-sky-300",
    dot: "bg-sky-400",
  },
  Contract: {
    label: "Contract",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    dot: "bg-amber-400",
  },
  Remote: {
    label: "Remote",
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  Freelance: {
    label: "Freelance",
    bg: "bg-rose-500/10",
    text: "text-rose-300",
    dot: "bg-rose-400",
  },
};

interface JobPostingCardProps {
  job: JobPosting;
}

export default function JobPostingCard({ job }: JobPostingCardProps) {
  const typeConfig = TYPE_CONFIG[job.type] ?? TYPE_CONFIG["Full-Time"];

  // Format relative date
  const postedDate = new Date(job.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="group relative flex flex-col h-full bg-[#0f0f1a] border border-white/[0.07] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-violet-950/60 hover:border-violet-500/25">
      {/* Top gradient accent bar */}
      <div className="h-0.5 w-full bg-gradient-to-r from-violet-600 via-indigo-500 to-sky-500 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="flex flex-col flex-1 p-6 gap-4">
        {/* Header — company + type badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Company avatar */}
            <div
              className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-sm font-bold bg-gradient-to-br from-violet-600 to-indigo-700 text-white shadow-md"
              aria-hidden
            >
              {job.company.charAt(0)}
            </div>
            <span className="text-sm text-white/50 font-medium truncate">
              {job.company}
            </span>
          </div>

          {/* Job type badge */}
          <span
            className={`flex items-center gap-1.5 shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${typeConfig.bg} ${typeConfig.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${typeConfig.dot}`} />
            {typeConfig.label}
          </span>
        </div>

        {/* Job title */}
        <div>
          <h2 className="text-lg font-bold text-white leading-snug group-hover:text-violet-300 transition-colors duration-200">
            {job.title}
          </h2>
          <p className="flex items-center gap-1.5 mt-1.5 text-xs text-white/40 font-medium">
            <svg
              className="w-3.5 h-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            {job.location}
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-white/55 leading-relaxed line-clamp-3 flex-1">
          {job.description}
        </p>

        {/* Footer — salary + date */}
        <div className="flex items-center justify-between text-xs text-white/35 font-medium pt-1 border-t border-white/[0.06]">
          {job.salary_range ? (
            <span className="text-emerald-400/80 font-semibold">
              {job.salary_range}
            </span>
          ) : (
            <span>Salary TBD</span>
          )}
          <span>Posted {postedDate}</span>
        </div>

        {/* Apply Now CTA */}
        <ApplyButton jobId={job.id} />
      </div>
    </article>
  );
}
