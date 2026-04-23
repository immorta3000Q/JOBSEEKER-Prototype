import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

export default async function JobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user || user.role !== 'recruiter') {
    redirect('/login');
  }

  const job = await db.getJobById(id);
  
  if (!job) {
    notFound();
  }

  // Ensure this recruiter owns this job
  if (job.recruiterId !== user.id) {
    redirect('/recruiter/dashboard');
  }

  const applications = await db.getApplicationsForJob(id);
  const users = await db.getUsers();

  // Attach applicant details to applications
  const enhancedApplications = applications.map(app => {
    const applicant = users.find(u => u.id === app.seekerId);
    return { ...app, applicant };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex-grow">
      <Link href="/recruiter/dashboard" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Candidates for: {job.title}</h1>
        <p className="text-gray-600 mt-1">Review the {enhancedApplications.length} candidate(s) who applied for this position.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {enhancedApplications.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {enhancedApplications.map((app) => (
              <li key={app.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <h3 className="text-lg font-medium text-gray-900">
                      {app.applicant?.name || 'Unknown Applicant'}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                      ${app.status === 'reviewed' ? 'bg-blue-100 text-blue-800' : ''}
                      ${app.status === 'accepted' ? 'bg-green-100 text-green-800' : ''}
                      ${app.status === 'rejected' ? 'bg-red-100 text-red-800' : ''}
                    `}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
                    >
                      View Resume
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-16 px-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No applications yet</h3>
            <p className="mt-1 text-sm text-gray-500">When candidates apply, they will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
