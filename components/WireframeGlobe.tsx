import React from 'react';

const WireframeGlobe: React.FC<{ color: string }> = ({ color }) => {
  return (
    <div className="relative w-64 h-64 md:w-96 md:h-96 animate-pulse opacity-80">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.1 }} />
            <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="90" stroke={color} strokeWidth="1" fill="url(#grad1)" className="opacity-50" />
        
        {/* Longitude lines */}
        <ellipse cx="100" cy="100" rx="30" ry="90" stroke={color} strokeWidth="1" fill="none" className="opacity-40" />
        <ellipse cx="100" cy="100" rx="60" ry="90" stroke={color} strokeWidth="1" fill="none" className="opacity-40" />
        <line x1="100" y1="10" x2="100" y2="190" stroke={color} strokeWidth="1" className="opacity-60" />

        {/* Latitude lines */}
        <ellipse cx="100" cy="100" rx="90" ry="30" stroke={color} strokeWidth="1" fill="none" className="opacity-40" />
        <ellipse cx="100" cy="100" rx="90" ry="60" stroke={color} strokeWidth="1" fill="none" className="opacity-40" />
        <line x1="10" y1="100" x2="190" y2="100" stroke={color} strokeWidth="1" className="opacity-60" />
        
        {/* Floating elements */}
        <rect x="130" y="40" width="10" height="10" fill={color} className="animate-ping" />
        <rect x="50" y="140" width="6" height="6" fill={color} className="animate-ping" style={{ animationDelay: '0.5s' }} />
      </svg>
    </div>
  );
};

export default WireframeGlobe;