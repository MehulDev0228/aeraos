import React, { useState } from 'react';
import { Terminal, Github, Mail, ArrowRight, Code, User, Command, ChevronLeft, Loader2 } from 'lucide-react';
import Background from './Background';

interface AuthViewProps {
  onLogin: (role: 'USER' | 'DEVELOPER') => void;
  onBack: () => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, onBack }) => {
  const [step, setStep] = useState<'PROVIDERS' | 'PROCESSING' | 'ROLE'>('PROVIDERS');

  const handleProviderClick = () => {
    setStep('PROCESSING');
    // Simulate auth processing delay
    setTimeout(() => {
      setStep('ROLE');
    }, 1500);
  };

  return (
    <div className="relative w-screen h-screen flex items-center justify-center overflow-hidden bg-black text-white">
      <Background color="#00FF94" />
      
      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-12 p-6">
        
        {/* Left: Branding */}
        <div className="flex flex-col justify-center space-y-6">
           <div 
             onClick={onBack}
             className="flex items-center gap-2 cursor-pointer hover:text-aera-green transition-colors w-fit"
           >
              <Terminal className="w-6 h-6" />
              <span className="font-bold text-xl tracking-widest">AERA_OS</span>
           </div>
           
           <h1 className="font-display text-6xl md:text-7xl font-bold uppercase leading-tight">
              {step === 'ROLE' ? (
                <>
                  Select <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-aera-yellow to-aera-green">Identity</span>
                </>
              ) : (
                <>
                  Access <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-aera-green to-aera-blue">The Portal</span>
                </>
              )}
           </h1>
           <p className="font-mono text-white/60 max-w-sm border-l-2 border-white/20 pl-4">
              {step === 'ROLE' 
                ? "Identity verified. Choose your operating mode to initialize the dashboard." 
                : "Secure gateway to your autonomous workforce. Initialize connection to proceed."}
           </p>
        </div>

        {/* Right: Login Options */}
        <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-2xl shadow-2xl relative overflow-hidden min-h-[450px] flex flex-col justify-center">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-aera-green via-aera-blue to-aera-pink"></div>
           
           {step === 'PROVIDERS' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="space-y-4">
                   <button onClick={handleProviderClick} className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-3 hover:bg-gray-200 transition-all group">
                      <Command className="w-5 h-5" />
                      <span>Continue with Google</span>
                   </button>
                   <button onClick={handleProviderClick} className="w-full flex items-center justify-center gap-3 bg-white/5 border border-white/20 text-white font-bold py-3 hover:bg-white/10 transition-all">
                      <Github className="w-5 h-5" />
                      <span>Continue with GitHub</span>
                   </button>
                   <button onClick={handleProviderClick} className="w-full flex items-center justify-center gap-3 bg-white/5 border border-white/20 text-white font-bold py-3 hover:bg-white/10 transition-all">
                      <Mail className="w-5 h-5" />
                      <span>Continue with Email</span>
                   </button>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-white/30 font-mono uppercase">By continuing, you accept the AERA Protocol</p>
                </div>
             </div>
           )}

           {step === 'PROCESSING' && (
             <div className="flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-300">
                <Loader2 className="w-10 h-10 text-aera-green animate-spin" />
                <p className="font-mono text-xs text-aera-green animate-pulse tracking-widest">VERIFYING_CREDENTIALS...</p>
             </div>
           )}

           {step === 'ROLE' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="flex items-center gap-2 mb-2">
                   <button onClick={() => setStep('PROVIDERS')} className="text-white/40 hover:text-white transition-colors">
                      <ChevronLeft className="w-5 h-5" />
                   </button>
                   <span className="text-xs font-mono text-white/50 uppercase flex items-center gap-2">
                      <div className="w-2 h-2 bg-aera-green rounded-full animate-pulse"/> Account Connected
                   </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                   <button 
                     onClick={() => onLogin('USER')}
                     className="group p-4 border border-white/10 bg-white/5 hover:border-aera-yellow hover:bg-aera-yellow/10 transition-all rounded-lg text-left flex items-center gap-4"
                   >
                      <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center group-hover:bg-aera-yellow/20 group-hover:text-aera-yellow transition-colors">
                        <User className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white group-hover:text-aera-yellow">USER</div>
                        <div className="text-[10px] text-white/50 font-mono">I want to hire agents</div>
                      </div>
                      <ArrowRight className="w-5 h-5 ml-auto text-white/20 group-hover:text-aera-yellow group-hover:translate-x-1 transition-all" />
                   </button>
                   
                   <button 
                     onClick={() => onLogin('DEVELOPER')}
                     className="group p-4 border border-white/10 bg-white/5 hover:border-aera-blue hover:bg-aera-blue/10 transition-all rounded-lg text-left flex items-center gap-4"
                   >
                      <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center group-hover:bg-aera-blue/20 group-hover:text-aera-blue transition-colors">
                        <Code className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white group-hover:text-aera-blue">DEVELOPER</div>
                        <div className="text-[10px] text-white/50 font-mono">I want to build agents</div>
                      </div>
                      <ArrowRight className="w-5 h-5 ml-auto text-white/20 group-hover:text-aera-blue group-hover:translate-x-1 transition-all" />
                   </button>
                </div>
             </div>
           )}

        </div>

      </div>
    </div>
  );
};

export default AuthView;