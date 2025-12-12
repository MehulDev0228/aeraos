import React, { useState } from 'react';
import { X, ArrowRight, Terminal } from 'lucide-react';

interface LoginOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginOverlay: React.FC<LoginOverlayProps> = ({ isOpen, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-1">
        {/* Neon Border Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-aera-green via-aera-blue to-aera-pink opacity-50 blur-sm rounded-lg" />
        
        <div className="relative bg-black border border-white/10 p-8 rounded-lg shadow-2xl">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center mb-8">
            <Terminal className="w-10 h-10 text-aera-green mb-4" />
            <h2 className="font-display text-3xl font-bold text-white tracking-wide">
              {isLogin ? 'SYSTEM ACCESS' : 'CREATE ID'}
            </h2>
            <p className="font-mono text-xs text-aera-green mt-2">
              SECURE CONNECTION // ENCRYPTED
            </p>
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-1">
              <label className="text-xs font-mono text-white/60 ml-1">IDENTITY</label>
              <input 
                type="email" 
                placeholder="user@aera.os"
                className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-aera-green focus:ring-1 focus:ring-aera-green transition-all font-mono"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-mono text-white/60 ml-1">PASSPHRASE</label>
              <input 
                type="password" 
                placeholder="••••••••••••"
                className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-aera-green focus:ring-1 focus:ring-aera-green transition-all font-mono"
              />
            </div>

            <button className="w-full bg-white text-black font-bold font-mono uppercase py-4 mt-6 hover:bg-aera-green hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group">
              {isLogin ? 'Authenticate' : 'Initialize'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-6 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-mono text-white/40 hover:text-white transition-colors border-b border-transparent hover:border-white"
            >
              {isLogin ? 'NO ID? REQUEST ACCESS' : 'ALREADY VERIFIED? LOGIN'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginOverlay;