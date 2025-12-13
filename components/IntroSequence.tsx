import React, { useEffect, useState } from 'react';

interface IntroSequenceProps {
  onComplete: () => void;
}

const IntroSequence: React.FC<IntroSequenceProps> = ({ onComplete }) => {
  const [logs, setLogs] = useState<string[]>([]);
  const [showLogo, setShowLogo] = useState(false);

  const bootLogs = [
    "INITIALIZING AERA_KERNEL v2.4.0...",
    "CHECKING MEMORY INTEGRITY... OK",
    "MOUNTING NEURAL NETWORKS... OK",
    "ESTABLISHING SECURE HANDSHAKE...",
    "ALLOCATING WORKFORCE THREADS...",
    "SYSTEM_READY."
  ];

  useEffect(() => {
    // Sequence the text logs
    let delay = 0;
    bootLogs.forEach((log, index) => {
      delay += Math.random() * 300 + 100;
      setTimeout(() => {
        setLogs(prev => [...prev, log]);
      }, delay);
    });

    // Show the logo flash
    setTimeout(() => {
      setShowLogo(true);
    }, delay + 500);

    // End sequence
    setTimeout(() => {
      onComplete();
    }, delay + 2000);

  }, []);

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center font-mono text-xs md:text-sm p-8 cursor-wait">
      {!showLogo ? (
        <div className="w-full max-w-lg">
          {logs.map((log, i) => (
            <div key={i} className="text-aera-green/80 mb-1 animate-in fade-in slide-in-from-left-2 duration-100">
              <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
              {log}
            </div>
          ))}
          <div className="w-2 h-4 bg-aera-green animate-pulse mt-2"></div>
        </div>
      ) : (
        <div className="animate-in zoom-in duration-700 flex flex-col items-center">
            <h1 className="text-6xl md:text-9xl font-display font-black text-white tracking-tighter mix-blend-difference mb-4">
                AERA
            </h1>
            <div className="h-1 w-0 bg-aera-green animate-[width_1s_ease-out_forwards] rounded-full"></div>
        </div>
      )}
    </div>
  );
};

export default IntroSequence;