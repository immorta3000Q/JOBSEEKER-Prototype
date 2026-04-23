import React, { Suspense } from 'react';
import ChatLayout from '@/components/chat/ChatLayout';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Messages | HR Dashboard',
  description: 'Communicate with candidates in real-time.',
};

export default function ChatPage() {
  return (
    <main className="h-screen flex flex-col">
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center bg-[#07070f]">
           <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }>
        <ChatLayout />
      </Suspense>
    </main>
  );
}
