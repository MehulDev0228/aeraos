import React from 'react';
import { Play } from 'lucide-react';

interface StartButtonProps {
  label: string;
  color: string;
  onClick?: () => void;
}

const StartButton: React.FC<StartButtonProps> = ({ label, color, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="group relative inline-flex items-center justify-center px-12 py-4 border-2 bg-black text-white font-bold text-xl tracking-wider hover:bg-white/5 transition-all duration-300"
      style={{ borderColor: color }}
    >
      <span 
        className="absolute inset-0 w-full h-full opacity-0 group-hover:opacity-20 transition-opacity" 
        style={{ backgroundColor: color }} 
      />
      
      {/* Hard shadow effect */}
      <div 
        className="absolute top-2 left-2 w-full h-full -z-10 transition-transform group-hover:translate-x-1 group-hover:translate-y-1"
        style={{ backgroundColor: color }}
      />

      <Play className="w-6 h-6 mr-3 fill-current" />
      {label}
    </button>
  );
};

export default StartButton;