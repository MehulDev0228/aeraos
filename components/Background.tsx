import React from 'react';

interface BackgroundProps {
  color: string;
}

const Background: React.FC<BackgroundProps> = ({ color }) => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Dot Grid */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(${color} 1.5px, transparent 1.5px)`,
          backgroundSize: '24px 24px'
        }}
      />
      
      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_90%)]" />
      
      {/* Scanline overlay */}
      <div className="absolute inset-0 scanlines opacity-30 mix-blend-overlay"></div>
    </div>
  );
};

export default Background;