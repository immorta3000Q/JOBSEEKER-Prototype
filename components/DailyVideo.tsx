'use client';

import React, { useState, useEffect, useCallback } from 'react';
import DailyIframe, { DailyCall } from '@daily-co/daily-js';
import { DailyProvider, useCallObject } from '@daily-co/daily-react';
import { useDaily, useDailyEvent, useLocalSessionId, useParticipantIds, DailyVideo as DailyVideoComponent, DailyAudio } from '@daily-co/daily-react';
import { Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';

interface DailyVideoProps {
  roomUrl: string;
}

export default function DailyVideo({ roomUrl }: DailyVideoProps) {
  const [callObject, setCallObject] = useState<DailyCall | null>(null);

  useEffect(() => {
    if (!roomUrl) return;

    const newCallObject = DailyIframe.createCallObject({
      url: roomUrl,
    });

    setCallObject(newCallObject);

    return () => {
      newCallObject.destroy();
    };
  }, [roomUrl]);

  return (
    <div className="w-full h-full min-h-[600px] border border-gray-800 rounded-2xl overflow-hidden bg-[#0a0a0a] flex items-center justify-center shadow-2xl relative">
      {callObject ? (
        <DailyProvider callObject={callObject}>
          <VideoCallInterface />
        </DailyProvider>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 font-medium tracking-wide">Initializing video call...</p>
        </div>
      )}
    </div>
  );
}

function VideoCallInterface() {
  const callObject = useDaily();
  const localSessionId = useLocalSessionId();
  const allParticipants = useParticipantIds();
  const remoteParticipants = allParticipants.filter((id) => id !== localSessionId);

  const [callState, setCallState] = useState<string>('idle');
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);

  // Event Listeners for Call State
  useDailyEvent('joined-meeting', useCallback(() => setCallState('joined'), []));
  useDailyEvent('left-meeting', useCallback(() => setCallState('left'), []));
  useDailyEvent('error', useCallback((e) => console.error('Daily error:', e), []));

  useEffect(() => {
    if (callObject && callState === 'idle') {
      callObject.join().then(() => {
         setCallState('joined');
      }).catch(err => {
         console.error("Failed to join:", err);
      });
    }
  }, [callObject, callState]);

  const toggleMic = () => {
    if (callObject) {
      const newState = !isMicOn;
      callObject.setLocalAudio(newState);
      setIsMicOn(newState);
    }
  };

  const toggleCamera = () => {
    if (callObject) {
      const newState = !isCameraOn;
      callObject.setLocalVideo(newState);
      setIsCameraOn(newState);
    }
  };

  const leaveCall = () => {
    if (callObject) {
      callObject.leave();
    }
  };

  if (callState === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
         <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
         <p className="text-gray-400 font-medium tracking-wide">Connecting securely...</p>
      </div>
    );
  }

  if (callState === 'left') {
    return (
      <div className="text-white text-center bg-gray-900/50 p-8 rounded-2xl backdrop-blur-sm border border-gray-800">
        <p className="text-2xl font-semibold mb-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Interview Ended</p>
        <p className="text-gray-400 mb-6 font-medium">You have successfully left the call.</p>
        <button onClick={() => window.location.reload()} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg hover:shadow-emerald-500/25">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col bg-[#0a0a0a]">
      <DailyAudio />
      {/* Main Video Area */}
      <div className="flex-grow flex justify-center items-center p-4 relative overflow-hidden">
        
        {/* Remote Participants */}
        {remoteParticipants.length > 0 ? (
          <div className="w-full h-full grid gap-4 items-center justify-items-center" style={{ gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(remoteParticipants.length))}, minmax(0, 1fr))` }}>
             {remoteParticipants.map((id) => (
               <div key={id} className="relative w-full h-full max-h-full bg-gray-900/80 rounded-xl overflow-hidden shadow-2xl border border-gray-800 flex items-center justify-center">
                  <DailyVideoComponent sessionId={id} type="video" fit="cover" className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-white font-medium text-sm flex items-center gap-2 border border-white/10">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      Participant
                  </div>
               </div>
             ))}
          </div>
        ) : (
             <div className="flex flex-col items-center justify-center space-y-4 bg-gray-900/40 p-12 rounded-3xl border border-gray-800/50 backdrop-blur-sm shadow-2xl">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Video className="w-8 h-8 text-emerald-500" />
                </div>
                <div className="text-center">
                   <h3 className="text-xl font-semibold text-white mb-1">Waiting Room</h3>
                   <p className="text-gray-400">The other participant hasn't joined yet.</p>
                </div>
             </div>
        )}

        {/* Local Participant (PiP) */}
        {localSessionId && (
          <div className="absolute top-4 right-4 w-48 shadow-[0_8px_30px_rgb(0,0,0,0.5)] border-2 border-gray-700/80 rounded-xl bg-gray-900 z-10 overflow-hidden transform transition-all duration-300 hover:scale-105 group aspect-[4/3] flex items-center justify-center">
             <DailyVideoComponent sessionId={localSessionId} type="video" fit="cover" className="w-full h-full object-cover" />
             <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-white text-xs font-medium border border-white/10">
                 You
             </div>
          </div>
        )}
      </div>

      {/* Modern Controls Footer */}
      <div className="flex items-center justify-center gap-4 p-6 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center gap-4 bg-gray-900/80 backdrop-blur-xl p-3 rounded-full border border-gray-800 shadow-2xl">
           <button
             onClick={toggleMic}
             className={`p-4 rounded-full flex items-center justify-center transition-all duration-200 ${
               isMicOn ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]'
             }`}
             title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
           >
             {isMicOn ? <Mic size={22} className="stroke-[2.5]" /> : <MicOff size={22} className="stroke-[2.5]" />}
           </button>
           
           <button
             onClick={toggleCamera}
             className={`p-4 rounded-full flex items-center justify-center transition-all duration-200 ${
               isCameraOn ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]'
             }`}
             title={isCameraOn ? "Turn off Camera" : "Turn on Camera"}
           >
             {isCameraOn ? <Video size={22} className="stroke-[2.5]" /> : <VideoOff size={22} className="stroke-[2.5]" />}
           </button>
           
           <div className="w-[1px] h-8 bg-gray-800 mx-2"></div>
           
           <button
             onClick={leaveCall}
             className="px-6 py-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition-all duration-200 shadow-[0_0_20px_rgba(225,29,72,0.3)] hover:shadow-[0_0_25px_rgba(225,29,72,0.5)] font-semibold tracking-wide gap-2"
           >
             <PhoneOff size={20} className="stroke-[2.5]" />
             Leave
           </button>
        </div>
      </div>
    </div>
  );
}
