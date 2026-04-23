import Link from "next/link";
import { db } from "@/lib/db";

export default async function Home() {
  const jobs = (await db.getJobs()).slice(0, 3); // Featured jobs

  return (
    <div className="flex flex-col flex-grow">
      {/* Hero Section */}
      <section className="bg-blue-700 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            Find the job that fits your life
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Discover thousands of job opportunities with top companies and startups around the world.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link 
              href="/jobs" 
              className="bg-white text-blue-700 hover:bg-gray-50 px-8 py-3 rounded-lg text-lg font-semibold transition-colors shadow-lg"
            >
              Browse Jobs
            </Link>
            <Link 
              href="/login" 
              className="bg-transparent border-2 border-white hover:bg-blue-600 px-8 py-3 rounded-lg text-lg font-semibold transition-colors shadow-lg"
            >
              Post a Job
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 flex-grow">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Featured Opportunities</h2>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <Link href={`/jobs/${job.id}`} key={job.id} className="block group">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition-all hover:shadow-md hover:border-blue-300 h-full flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-gray-600 font-medium mt-1">{job.company}</p>
                    </div>
                    <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded border border-blue-100">
                      {job.type}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 mb-4 flex-grow flex flex-col space-y-1">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {job.location}
                    </div>
                    <div className="flex items-center text-gray-400 mt-2">
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100 text-sm font-medium text-blue-600 flex items-center">
                    View Details
                    <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link 
              href="/jobs" 
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              View All Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
