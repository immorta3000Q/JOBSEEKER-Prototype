import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import LogoutButton from './LogoutButton';

export default async function Navigation() {
  const user = await getCurrentUser();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-blue-600 tracking-tight">
              JobPortal
            </Link>
            <div className="hidden md:flex ml-10 space-x-8">
              <Link href="/jobs" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">
                Find Jobs
              </Link>
              {user?.role === 'recruiter' && (
                <Link href="/recruiter/dashboard" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">
                  Recruiter Dashboard
                </Link>
              )}
              {user?.role === 'seeker' && (
                <Link href="/dashboard" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">
                  My Applications
                </Link>
              )}
              {user && (
                <Link href="/profile" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">
                  Profile
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500 hidden sm:block">
                  Welcome, <strong className="text-gray-900">{user.name}</strong>
                </span>
                <LogoutButton />
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link href="/login" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors">
                  Log in
                </Link>
                <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-colors">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
