
import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

// Reusing style of LiveTerminal but allowing simpler string[] input or backend log object
interface LiveLogViewerProps {
    logs: any[];
}

const LiveLogViewer: React.FC<LiveLogViewerProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-[#050505] border border-white/20 rounded-lg p-1 overflow-hidden flex flex-col h-64 md:h-96 shadow-2xl">
         <div className="bg-white/5 px-4 py-2 flex items-center gap-4 border-b border-white/10 select-none">
             <Terminal className="w-3 h-3 text-white/40" />
             <div className="flex-1 text-center font-mono text-[10px] text-white/30 tracking-wider">LIVE_EXECUTION_STREAM</div>
         </div>
         <div ref={scrollRef} className="p-4 font-mono text-xs space-y-2 overflow-y-auto flex-1 custom-scrollbar">
            {logs.length === 0 && <div className="text-white/20 text-center mt-10">WAITING FOR STREAM...</div>}
            {logs.map((log, i) => (
                <div key={i} className="flex gap-2">
                    <span className="text-white/30 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                    <span className="text-aera-green">➜</span>
                    <span className="text-white/80">{typeof log === 'string' ? log : JSON.stringify(log)}</span>
                </div>
            ))}
         </div>
    </div>
  );
};

export default LiveLogViewer;
