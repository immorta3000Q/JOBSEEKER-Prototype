'use client';

import React, { useEffect, useState, useRef } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import type { ChatMessage } from '@/lib/types';
import { Send, Loader2 } from 'lucide-react';

interface RealtimeChatProps {
  applicationId: string;
}

export default function RealtimeChat({ applicationId }: RealtimeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const supabase = getSupabaseBrowserClient();

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!supabase) {
        setIsLoading(false);
        return;
    }

    const fetchInitialMessages = async () => {
      // Fetch initial messages for this application
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: true });

      if (!error && data) {
        setMessages(data as ChatMessage[]);
      } else if (error) {
         console.error("Error fetching messages:", error);
      }
      setIsLoading(false);
    };

    fetchInitialMessages();

    // Subscribe to realtime inserts on chat_messages specifically for this application
    const channel = supabase
      .channel(`chat:app-${applicationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `application_id=eq.${applicationId}`,
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          // Only append if it's not already in the state (if sent locally)
          setMessages((prev) => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [applicationId, supabase]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !supabase) return;

    setIsSending(true);
    // Optimistically create a temporary message (without an ID until DB confirms)
    const tempMessage = {
      id: crypto.randomUUID(), // Temp ID
      application_id: applicationId,
      content: newMessage,
      sender_id: 'current-user-id', 
      sender_name: 'You',
      is_own: true,
      created_at: new Date().toISOString(),
      profile_pic_url: null,
      room_id: applicationId // fallback if room_id is used closely to application_id
    };

    // Optimistic UI Update
    setMessages(prev => [...prev, tempMessage as unknown as ChatMessage]);
    const messageContent = newMessage;
    setNewMessage('');

    // Insert payload into Supabase
    const { error } = await supabase.from('chat_messages').insert([
      {
        application_id: applicationId,
        content: messageContent,
        sender_id: 'current-user-id',
        sender_name: 'You',
        is_own: true, 
      },
    ]);

    if (error) {
        console.error("Error sending message:", error);
        // Rollback optimistic update on error
        setMessages(prev => prev.filter(m => m.id !== tempMessage.id));
        setNewMessage(messageContent);
    }
    
    setIsSending(false);
  };

  if (!supabase) {
    return (
      <div className="p-4 border border-rose-200 bg-rose-50 rounded-lg text-rose-800 text-sm font-medium shadow-sm">
        Supabase Realtime is not configured. Please verify your NEXT_PUBLIC_SUPABASE_URL and Anon Key in .env.local.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] border border-gray-200 rounded-xl bg-white shadow-lg overflow-hidden font-sans">
      <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 p-4 shrink-0 flex items-center justify-between">
         <div>
             <h3 className="font-semibold text-gray-900 text-base tracking-tight">Application Chat</h3>
             <div className="flex items-center gap-2 mt-0.5">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <p className="text-xs text-emerald-600 font-medium">Real-time collaboration</p>
             </div>
         </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
             <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
             <div className="bg-gray-100 p-4 rounded-full mb-3">
                 <Send className="w-6 h-6 text-gray-300" />
             </div>
             <p className="font-medium text-sm">No messages yet.</p>
             <p className="text-xs">Start the conversation below!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col group ${
                msg.is_own ? 'items-end' : 'items-start'
              }`}
            >
              {!msg.is_own && <span className="text-[11px] text-gray-500 font-medium mb-1 ml-1">{msg.sender_name}</span>}
              <div
                className={`max-w-[85%] px-4 py-2.5 rounded-2xl shadow-sm leading-relaxed ${
                  msg.is_own
                    ? 'bg-emerald-600 text-white rounded-tr-sm shadow-emerald-500/20'
                    : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'
                }`}
              >
                <p className="text-[14px]">{msg.content}</p>
                <div className={`text-[10px] mt-1 flex justify-end ${msg.is_own ? 'text-emerald-100' : 'text-gray-400'}`}>
                   {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      <div className="p-4 bg-white border-t border-gray-100 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-gray-800 placeholder:text-gray-400"
            disabled={isSending}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isSending}
            className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shrink-0 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95"
            aria-label="Send message"
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
          </button>
        </form>
      </div>
    </div>
  );
}
