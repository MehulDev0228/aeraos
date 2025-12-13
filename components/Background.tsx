import React from 'react';

interface BackgroundProps {
  color: string;
}

const Background: React.FC<BackgroundProps> = ({ color }) => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#020202]">
      {/* Moving Floor Grid */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          transform: 'perspective(500px) rotateX(60deg) scale(2)',
          transformOrigin: 'top center',
          animation: 'moveGrid 4s linear infinite' // Defined in index.html styles
        }}
      />
      
      {/* Vignette & Gradient Fog */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_80%)]" />
      
      {/* Scanline overlay */}
      <div className="absolute inset-0 scanlines opacity-20 mix-blend-overlay"></div>
    </div>
  );
};

export default Background;