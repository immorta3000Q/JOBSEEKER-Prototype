"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type KeyboardEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient, DEMO_USER } from "@/lib/supabase-browser";
import { getChatRooms, getChatMessages, sendMessage } from "@/app/actions";
import type { ChatRoom, ChatMessage } from "@/lib/types";

// ── Constants ─────────────────────────────────────────────────────────────────
const DEMO_REPLIES = [
  "That sounds great! Let me check my calendar and get back to you shortly.",
  "Thanks for the update — we're excited to move forward!",
  "Perfect, I'll loop in the team and we'll have something scheduled by EOD.",
  "Could you tell us more about your experience with the tech stack?",
  "Looking forward to connecting! Would next Tuesday morning work for you?",
  "Great question — we can definitely cover that during the call.",
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatRelativeTime(iso?: string): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  if (diff < 86_400_000)
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// Deterministic color from name
const AVATAR_COLORS = [
  "from-violet-600 to-indigo-700",
  "from-sky-600 to-blue-700",
  "from-emerald-600 to-teal-700",
  "from-rose-600 to-pink-700",
  "from-amber-600 to-orange-700",
];
function avatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Avatar({ name, profilePicUrl, size = "md" }: { name: string; profilePicUrl: string | null; size?: "sm" | "md" }) {
  const sz = size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";
  if (profilePicUrl) {
    return <img src={profilePicUrl} alt={name} className={`${sz} rounded-full object-cover shrink-0`} />;
  }
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br ${avatarColor(name)} flex items-center justify-center font-bold text-white shrink-0`}>
      {initials(name)}
    </div>
  );
}

function RoomItem({
  room,
  selected,
  onClick,
}: {
  room: ChatRoom;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left px-4 py-3.5 flex items-start gap-3 transition-all duration-150
        border-l-2 hover:bg-white/[0.04]
        ${selected
          ? "bg-white/[0.06] border-violet-500"
          : "border-transparent hover:border-white/20"
        }
      `}
    >
      {/* Company avatar */}
      <Avatar name={room.name} profilePicUrl={null} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white truncate">{room.name}</span>
          <span className="text-[10px] text-white/30 shrink-0">{formatRelativeTime(room.last_message_at)}</span>
        </div>
        <p className="text-xs text-white/40 truncate mt-0.5">{room.role}</p>
        <p className="text-xs text-white/30 truncate mt-0.5">{room.last_message}</p>
      </div>

      {room.unread_count > 0 && (
        <span className="shrink-0 w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center mt-0.5">
          {room.unread_count}
        </span>
      )}
    </button>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  if (msg.is_own) {
    return (
      <div className="flex justify-end gap-2 group">
        <div className="max-w-[70%]">
          <div className="bg-gradient-to-br from-violet-600 to-indigo-600 text-white text-sm px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-lg shadow-violet-900/30 leading-relaxed">
            {msg.content}
          </div>
          <p className="text-[10px] text-white/25 mt-1 text-right">{formatMessageTime(msg.created_at)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 group">
      <Avatar name={msg.sender_name} profilePicUrl={msg.profile_pic_url} size="sm" />
      <div className="max-w-[70%]">
        <p className="text-[11px] font-semibold text-white/50 mb-1 ml-1">{msg.sender_name}</p>
        <div className="bg-white/[0.06] border border-white/[0.07] text-white/85 text-sm px-4 py-2.5 rounded-2xl rounded-tl-sm leading-relaxed">
          {msg.content}
        </div>
        <p className="text-[10px] text-white/25 mt-1 ml-1">{formatMessageTime(msg.created_at)}</p>
      </div>
    </div>
  );
}

function TypingIndicator({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
        <span className="text-xs text-white/40">{name.charAt(0)}</span>
      </div>
      <div className="bg-white/[0.06] border border-white/[0.07] px-4 py-2.5 rounded-2xl rounded-tl-sm">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ChatLayout() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingName, setTypingName] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;

  const searchParams = useSearchParams();
  const initialRoomId = searchParams.get("roomId");

  // ── Load rooms on mount ───────────────────────────────────────────────────
  useEffect(() => {
    getChatRooms(DEMO_USER.id).then((allRooms) => {
      setRooms(allRooms);
      if (initialRoomId) {
        setSelectedRoomId(initialRoomId);
      } else if (allRooms.length > 0 && !selectedRoomId) {
        setSelectedRoomId(allRooms[0].id);
      }
    });
  }, [initialRoomId]);

  // ── Load messages when room changes ──────────────────────────────────────
  useEffect(() => {
    if (!selectedRoomId) return;
    setIsLoadingMessages(true);
    setMessages([]);
    getChatMessages(selectedRoomId, DEMO_USER.id).then((msgs) => {
      setMessages(msgs);
      setIsLoadingMessages(false);
    });
  }, [selectedRoomId]);

  // ── Supabase realtime subscription ───────────────────────────────────────
  useEffect(() => {
    if (!selectedRoomId) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return; // demo mode — no realtime needed

    const channel = supabase
      .channel(`chat:${selectedRoomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${selectedRoomId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string; room_id: string; sender_id: string;
            content: string; created_at: string;
          };
          if (row.sender_id === DEMO_USER.id) return; // skip own (already optimistic)
          setMessages((prev) => [
            ...prev,
            {
              id: row.id,
              room_id: row.room_id,
              sender_id: row.sender_id,
              sender_name: "HR",
              profile_pic_url: null,
              content: row.content,
              created_at: row.created_at,
              is_own: false,
            },
          ]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedRoomId]);

  // ── Auto-scroll to bottom ─────────────────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    const content = input.trim();
    if (!content || !selectedRoomId || isSending) return;

    setInput("");
    setIsSending(true);

    // Optimistic own message
    const optimisticMsg: ChatMessage = {
      id: `opt-${Date.now()}`,
      room_id: selectedRoomId,
      sender_id: DEMO_USER.id,
      sender_name: DEMO_USER.full_name,
      profile_pic_url: null,
      content,
      created_at: new Date().toISOString(),
      is_own: true,
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    await sendMessage(selectedRoomId, DEMO_USER.id, content);
    setIsSending(false);

    // Demo mode: simulate HR typing then reply
    const supabase = getSupabaseBrowserClient();
    if (!supabase && selectedRoom) {
      const hrName = selectedRoom.name + " HR";
      setTypingName(hrName);
      setIsTyping(true);
      setTimeout(() => {
        const reply = DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `demo-${Date.now()}`,
            room_id: selectedRoomId,
            sender_id: "hr-demo",
            sender_name: hrName,
            profile_pic_url: null,
            content: reply,
            created_at: new Date().toISOString(),
            is_own: false,
          },
        ]);
      }, 1600);
    }

    inputRef.current?.focus();
  }, [input, selectedRoomId, isSending, selectedRoom]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-[#07070f] overflow-hidden">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-72 shrink-0 flex flex-col border-r border-white/[0.07] bg-[#0a0a14]">
        {/* Sidebar header */}
        <div className="px-5 py-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-sm font-bold text-white">Messages</h2>
          </div>
          <p className="text-xs text-white/35">{rooms.length} active conversations</p>
        </div>

        {/* Room list */}
        <div className="flex-1 overflow-y-auto">
          {rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center">
                <svg className="w-5 h-5 text-white/20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-xs text-white/30">No chat rooms yet</p>
            </div>
          ) : (
            rooms.map((room) => (
              <RoomItem
                key={room.id}
                room={room}
                selected={room.id === selectedRoomId}
                onClick={() => setSelectedRoomId(room.id)}
              />
            ))
          )}
        </div>

        {/* User footer */}
        <div className="px-4 py-3.5 border-t border-white/[0.07] flex items-center gap-3">
          <Avatar name={DEMO_USER.full_name} profilePicUrl={null} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate">{DEMO_USER.full_name}</p>
            <p className="text-[10px] text-white/35 truncate">{DEMO_USER.email}</p>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Online" />
        </div>
      </aside>

      {/* ── Main window ─────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0">
        {selectedRoom ? (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-4 px-6 py-4 border-b border-white/[0.07] bg-[#0a0a14] shrink-0">
              <Avatar name={selectedRoom.name} profilePicUrl={null} />
              <div>
                <h3 className="text-sm font-bold text-white">{selectedRoom.name}</h3>
                <p className="text-xs text-white/40">{selectedRoom.role}</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[10px] font-medium text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Online
                </span>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
              {isLoadingMessages ? (
                <div className="flex flex-col gap-3">
                  {[80, 60, 72, 55, 90].map((w, i) => (
                    <div
                      key={i}
                      className={`h-10 rounded-2xl bg-white/[0.04] animate-pulse ${i % 2 === 0 ? "self-start" : "self-end"}`}
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </div>
              ) : (
                <>
                  {messages.map((m) => <MessageBubble key={m.id} msg={m} />)}
                  {isTyping && <TypingIndicator name={typingName} />}
                </>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="shrink-0 px-6 py-4 border-t border-white/[0.07] bg-[#0a0a14]">
              <div className="flex items-end gap-3">
                <div className="flex-1 bg-white/[0.05] border border-white/[0.1] rounded-2xl px-4 py-3 focus-within:border-violet-500/40 focus-within:ring-2 focus-within:ring-violet-500/20 transition-all">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/25 resize-none outline-none leading-relaxed max-h-32 overflow-y-auto"
                    style={{ height: "auto" }}
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.style.height = "auto";
                      el.style.height = Math.min(el.scrollHeight, 128) + "px";
                    }}
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isSending}
                  className="
                    w-10 h-10 shrink-0 rounded-xl flex items-center justify-center
                    bg-gradient-to-br from-violet-600 to-indigo-600
                    text-white shadow-lg shadow-violet-900/40
                    hover:from-violet-500 hover:to-indigo-500 hover:scale-105
                    active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
                    transition-all duration-150
                  "
                >
                  {isSending ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="text-[10px] text-white/20 mt-2 text-center">
                Demo mode · messages are stored locally · connect Supabase for realtime persistence
              </p>
            </div>
          </>
        ) : (
          /* Empty state */
          <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 text-center">
            <div className="w-20 h-20 rounded-3xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
              <svg className="w-10 h-10 text-white/15" fill="none" stroke="currentColor" strokeWidth="1.25" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-semibold text-white mb-1">Select a conversation</h3>
              <p className="text-sm text-white/35">
                Choose a chat room from the left panel to start messaging.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
