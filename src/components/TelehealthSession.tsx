import React, { useState, useEffect, useRef } from 'react';
import { Appointment, Patient } from '../types';
import { Mic, MicOff, Video, VideoOff, PhoneOff, FileText, Save, User, Clock } from 'lucide-react';

interface TelehealthSessionProps {
  appointment: Appointment;
  patient?: Patient;
  onEndCall: (transcription: string) => void;
}

const TelehealthSession: React.FC<TelehealthSessionProps> = ({ appointment, patient, onEndCall }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [duration, setDuration] = useState(0);
  
  // Simulate Transcription Stream
  useEffect(() => {
    const interval = setInterval(() => {
      setDuration(d => d + 1);
    }, 1000);

    // Mock conversation phrases
    const phrases = [
      "Client: I've been practicing the 'R' sound at home.",
      "Provider: That's great! Can you show me how you position your tongue?",
      "Client: Like this... [Demonstrates]",
      "Provider: Very close! Try lifting the back of your tongue slightly more.",
      "Client: Okay, let me try again.",
      "Provider: Much better resonance that time.",
      "Client: It feels a bit easier today.",
      "Provider: Consistency is key. Let's try the word 'Rabbit' now."
    ];

    const transcriptInterval = setInterval(() => {
      const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
      setTranscription(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${randomPhrase}`]);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(transcriptInterval);
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900 text-white flex flex-col">
      {/* Header */}
      <div className="h-16 bg-slate-800 flex items-center justify-between px-6 shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
             <span className="font-mono font-bold text-red-400">{formatTime(duration)}</span>
          </div>
          <div className="border-l border-slate-600 pl-4">
             <h3 className="font-bold">{patient?.firstName} {patient?.lastName}</h3>
             <p className="text-xs text-slate-400">{appointment.serviceType}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-xs bg-indigo-600 px-2 py-1 rounded flex items-center gap-1">
             <ShieldCheck size={12} /> HIPAA Secure
           </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
         {/* Video Area */}
         <div className="flex-1 relative bg-black flex items-center justify-center p-4">
            {/* Remote Video (Mock) */}
            <div className="w-full h-full bg-slate-800 rounded-xl overflow-hidden relative flex items-center justify-center">
               <User size={120} className="text-slate-600" />
               <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded text-sm">
                  {patient?.firstName} {patient?.lastName} (Remote)
               </div>
            </div>

            {/* Local Video (PIP) */}
            <div className="absolute bottom-8 right-8 w-48 h-36 bg-slate-700 rounded-lg border-2 border-slate-600 shadow-xl overflow-hidden flex items-center justify-center">
               {!isVideoOff ? (
                  <div className="w-full h-full bg-slate-600 flex items-center justify-center">
                    <span className="text-xs text-slate-400">Local Camera</span>
                  </div>
               ) : (
                  <VideoOff className="text-red-400" />
               )}
            </div>
         </div>

         {/* Sidebar: Transcription */}
         <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col">
            <div className="p-4 border-b border-slate-700 flex items-center gap-2">
               <FileText className="text-indigo-400" size={18} />
               <span className="font-bold text-sm">Live Transcription</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs text-slate-300">
               {transcription.map((line, idx) => (
                  <div key={idx} className="border-b border-slate-700/50 pb-2">{line}</div>
               ))}
               <div ref={(el) => el?.scrollIntoView({ behavior: "smooth" })} />
            </div>
         </div>
      </div>

      {/* Footer Controls */}
      <div className="h-20 bg-slate-900 flex items-center justify-center gap-6">
         <button 
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-slate-700 hover:bg-slate-600'}`}
         >
            {isMuted ? <MicOff /> : <Mic />}
         </button>
         <button 
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-slate-700 hover:bg-slate-600'}`}
         >
            {isVideoOff ? <VideoOff /> : <Video />}
         </button>
         <button 
            onClick={() => onEndCall(transcription.join('\n'))}
            className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-full font-bold flex items-center gap-2 transition-all"
         >
            <PhoneOff /> End Call
         </button>
      </div>
    </div>
  );
};

// Helper icon for header
function ShieldCheck({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default TelehealthSession;