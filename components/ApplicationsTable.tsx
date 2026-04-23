import { getApplications } from "@/app/actions";
import StatusDropdown from "@/components/StatusDropdown";
import Link from "next/link";

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-xs font-bold text-white shadow">
      {initials}
    </div>
  );
}

// Statuses that can be scheduled (not already scheduled/closed)
const SCHEDULABLE = new Set(["APPLIED", "REVIEWING"]);

export default async function ApplicationsTable() {
  const applications = await getApplications();

  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
        <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center">
          <svg className="w-7 h-7 text-white/20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-white/35 text-sm">No applications yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-white/[0.07]">
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="border-b border-white/[0.07] bg-white/[0.03]">
            {["Applicant", "Email", "Position", "Company", "Applied", "Status", "Actions"].map(
              (col, i) => (
                <th
                  key={i}
                  className="px-5 py-3.5 text-xs font-semibold text-white/40 uppercase tracking-wider whitespace-nowrap"
                >
                  {col}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {applications.map((app, idx) => {
            const appliedDate = new Date(app.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            const scheduleHref =
              `/dashboard/schedule?` +
              new URLSearchParams({
                applicationId: app.id,
                name: app.full_name,
                job: app.job_title,
                company: app.job_company,
              }).toString();

            return (
              <tr
                key={app.id}
                className={`
                  border-b border-white/[0.05] transition-colors duration-150
                  hover:bg-white/[0.025]
                  ${idx % 2 === 0 ? "bg-transparent" : "bg-white/[0.015]"}
                `}
              >
                {/* Applicant */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={app.full_name} />
                    <span className="font-semibold text-white whitespace-nowrap">
                      {app.full_name}
                    </span>
                  </div>
                </td>

                {/* Email */}
                <td className="px-5 py-4 text-white/45 whitespace-nowrap">
                  {app.email}
                </td>

                {/* Position */}
                <td className="px-5 py-4 text-white/80 whitespace-nowrap max-w-[200px] truncate">
                  {app.job_title}
                </td>

                {/* Company */}
                <td className="px-5 py-4 text-white/50 whitespace-nowrap">
                  {app.job_company}
                </td>

                {/* Applied date */}
                <td className="px-5 py-4 text-white/35 whitespace-nowrap text-xs">
                  {appliedDate}
                </td>

                {/* Status dropdown */}
                <td className="px-5 py-4 min-w-[190px]">
                  <StatusDropdown
                    applicationId={app.id}
                    currentStatus={app.status}
                  />
                </td>

                {/* Schedule button — only for schedulable statuses */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {SCHEDULABLE.has(app.status) ? (
                      <Link
                        href={scheduleHref}
                        className="
                          inline-flex items-center gap-1.5 text-xs font-semibold
                          text-amber-300 bg-amber-500/10 border border-amber-500/20
                          hover:bg-amber-500/20 hover:border-amber-400/40
                          px-3 py-1.5 rounded-lg transition-all duration-150
                        "
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Schedule
                      </Link>
                    ) : (
                      <span className="text-xs text-white/20">—</span>
                    )}

                    <Link
                      href={`/dashboard/chat?roomId=${app.id}`}
                      className="
                        inline-flex items-center gap-1.5 text-xs font-semibold
                        text-indigo-300 bg-indigo-500/10 border border-indigo-500/20
                        hover:bg-indigo-500/20 hover:border-indigo-400/40
                        px-3 py-1.5 rounded-lg transition-all duration-150
                      "
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Chat
                    </Link>

                    {app.status === "INTERVIEW_SCHEDULED" && (
                      <Link
                        href={`/dashboard/coding?applicationId=${app.id}`}
                        className="
                          inline-flex items-center gap-1.5 text-xs font-semibold
                          text-emerald-300 bg-emerald-500/10 border border-emerald-500/20
                          hover:bg-emerald-500/20 hover:border-emerald-400/40
                          px-3 py-1.5 rounded-lg transition-all duration-150
                        "
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                        </svg>
                        Code
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
