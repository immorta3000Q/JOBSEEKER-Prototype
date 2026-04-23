import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import ApplyForm from "@/components/ApplyForm";
import { getCurrentUser } from "@/lib/auth";

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await db.getJobById(id);
  const user = await getCurrentUser();

  if (!job) {
    notFound();
  }

  // Check if the user has already applied
  let hasApplied = false;
  if (user?.role === 'seeker') {
    const applications = await db.getApplicationsForUser(user.id);
    hasApplied = applications.some(app => app.jobId === id);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <Link href="/jobs" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back to jobs
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-8 border-b border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <p className="text-xl text-gray-600 font-medium">{job.company}</p>
            </div>
            <span className="bg-blue-50 text-blue-700 font-semibold px-3 py-1 rounded-full border border-blue-100">
              {job.type}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 mt-6 text-gray-500">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              {job.location}
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Posted {new Date(job.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
          <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
            {job.description}
          </div>
        </div>

        <div className="bg-gray-50 p-8 border-t border-gray-200">
          {!user ? (
            <div className="text-center">
              <p className="text-gray-600 mb-4">Please log in as a job seeker to apply for this position.</p>
              <Link href="/login" className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors">
                Log In
              </Link>
            </div>
          ) : user.role === 'recruiter' ? (
            <div className="text-center">
              <p className="text-gray-600">You are logged in as a Recruiter. Only Job Seekers can apply.</p>
            </div>
          ) : hasApplied ? (
            <div className="bg-green-50 border border-green-200 rounded-md p-4 text-center">
              <p className="text-green-800 font-medium">You have already applied for this job!</p>
              <Link href="/dashboard" className="text-green-600 hover:text-green-700 text-sm mt-2 inline-block">
                View in your dashboard
              </Link>
            </div>
          ) : (
            <ApplyForm jobId={job.id} />
          )}
        </div>
      </div>
    </div>
  );
}
