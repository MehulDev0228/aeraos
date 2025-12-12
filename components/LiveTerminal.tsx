import React, { useEffect, useRef, useState } from 'react';
import { TaskLog } from '../types';

interface LiveTerminalProps {
  logs: TaskLog[];
  height?: string;
  className?: string;
}

const LiveTerminal: React.FC<LiveTerminalProps> = ({ logs, height = "h-64", className = "" }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll effect
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className={`bg-[#050505] border border-white/20 rounded-lg p-1 overflow-hidden flex flex-col ${className} ${height}`}>
      {/* Terminal Header */}
      <div className="bg-white/5 px-4 py-2 flex items-center gap-4 border-b border-white/10 select-none">
         <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
         </div>
         <div className="flex-1 text-center font-mono text-[10px] text-white/30 tracking-wider">root@aera-os:~</div>
      </div>
      
      {/* Terminal Content */}
      <div 
        ref={scrollRef}
        className="p-4 font-mono text-xs md:text-sm space-y-2 overflow-y-auto flex-1 custom-scrollbar relative"
      >
         <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-transparent pointer-events-none"></div>
         
         {logs.map((task, i) => (
            <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
               <span className="text-white/30 shrink-0 text-[10px] pt-0.5">[{task.timestamp || new Date().toLocaleTimeString()}]</span>
               <div className="flex flex-col md:flex-row md:gap-2">
                 <span className={`${
                    task.status === 'PROCESSING' ? 'text-aera-yellow' : 
                    task.status === 'FAILED' ? 'text-red-500' :
                    task.status === 'QUEUED' ? 'text-aera-blue' :
                    'text-aera-green'
                 } font-bold shrink-0`}>
                    {task.agentName || 'SYSTEM'}:
                 </span>
                 <span className="text-white/80">{task.action}</span>
               </div>
            </div>
         ))}
         
         {/* Live Cursor Line */}
         <div className="flex items-center gap-2 mt-2">
            <span className="text-aera-green font-bold text-sm">➜</span>
            <span className="text-aera-blue font-bold text-sm">~</span>
            <span className="w-2 h-4 bg-white/50 animate-pulse"></span>
         </div>
      </div>
    </div>
  );
};

export default LiveTerminal;