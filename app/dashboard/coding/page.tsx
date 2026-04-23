import React, { Suspense } from 'react';
import CollaborativeEditor from '@/components/CollaborativeEditor';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutGrid, ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Coding Workspace | HR Dashboard',
  description: 'Collaborative technical interview environment.',
};

interface CodingPageProps {
  searchParams: Promise<{ applicationId?: string }>;
}

export default async function CodingPage({ searchParams }: CodingPageProps) {
  const { applicationId } = await searchParams;
  const appId = applicationId || 'demo-session';

  return (
    <div className="flex flex-col h-screen bg-[#07070f] overflow-hidden">
      {/* Mini Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/[0.07] bg-[#0a0a14] shrink-0">
        <div className="flex items-center gap-4">
          <Link 
            href="/dashboard"
            className="p-2 rounded-lg hover:bg-white/5 text-white/50 hover:text-white transition-all group"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-white tracking-tight">Technical Interview</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">LIVE SESSION</span>
            </div>
            <p className="text-[11px] text-white/35 mt-0.5">Session ID: <span className="font-mono text-white/50">{appId}</span></p>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-4 lg:p-6 bg-[#07070f] relative overflow-hidden">
         {/* Background Glows */}
         <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/5 blur-[120px] pointer-events-none rounded-full" />
         <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-600/5 blur-[120px] pointer-events-none rounded-full" />

         <div className="h-full relative z-10 max-w-[1600px] mx-auto">
            <Suspense fallback={
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-slate-900/20 border border-white/5 rounded-2xl">
                 <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                 <p className="text-sm text-white/40 font-medium">Preparing collaboration engine...</p>
              </div>
            }>
               <CollaborativeEditor applicationId={appId} />
            </Suspense>
         </div>
      </main>
    </div>
  );
}
