import React, { useState } from 'react';
import { Terminal, ChevronLeft, User, Code, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import Background from './Background';
import BackendAuthPanel from './live/BackendAuthPanel';
import { API } from '../utils/api';

interface AuthViewProps {
  onLogin: (role: 'USER' | 'DEVELOPER') => void;
  onBack: () => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, onBack }) => {
  // Step is controlled either by internal state or by Auth flow (e.g. if we had a user object)
  // For now, we assume user logs in via Panel, then we might show Role selection if needed.
  const [step, setStep] = useState<'PROVIDERS' | 'ROLE'>('PROVIDERS');
  const [loadingRole, setLoadingRole] = useState(false);
  const [error, setError] = useState('');

  // When BackendAuthPanel completes a login (non-redirect flow), we move to role
  const handleLoggedIn = () => {
    setStep('ROLE');
  };

  const handleRoleSelect = async (role: 'USER' | 'DEVELOPER') => {
    setLoadingRole(true);
    setError('');
    
    try {
      // Tell backend which role this user is assuming
      const res = await API.post('/me/role', { role });
      
      // Even if backend fails (e.g. 404 endpoint in dev), we proceed if auth is valid for UI demo
      // In production, strictly check res.ok
      if (res.ok || res.status === 404) { 
        onLogin(role);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to set role');
      }
    } catch (e) {
      // Fallback for dev/demo if backend isn't fully ready
      onLogin(role);
    } finally {
      setLoadingRole(false);
    }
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
             <BackendAuthPanel 
                onLoggedIn={handleLoggedIn}
                onError={(msg) => setError(msg)}
             />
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

                {error && (
                  <div className="bg-red-500/10 border border-red-500/50 p-3 rounded flex items-center gap-2 text-red-500 text-xs font-mono">
                    <AlertCircle className="w-4 h-4" /> {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4">
                   <button 
                     onClick={() => handleRoleSelect('USER')}
                     disabled={loadingRole}
                     className="group p-4 border border-white/10 bg-white/5 hover:border-aera-yellow hover:bg-aera-yellow/10 transition-all rounded-lg text-left flex items-center gap-4 disabled:opacity-50"
                   >
                      <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center group-hover:bg-aera-yellow/20 group-hover:text-aera-yellow transition-colors">
                        {loadingRole ? <Loader2 className="w-6 h-6 animate-spin" /> : <User className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-white group-hover:text-aera-yellow">USER</div>
                        <div className="text-[10px] text-white/50 font-mono">I want to hire agents</div>
                      </div>
                      <ArrowRight className="w-5 h-5 ml-auto text-white/20 group-hover:text-aera-yellow group-hover:translate-x-1 transition-all" />
                   </button>
                   
                   <button 
                     onClick={() => handleRoleSelect('DEVELOPER')}
                     disabled={loadingRole}
                     className="group p-4 border border-white/10 bg-white/5 hover:border-aera-blue hover:bg-aera-blue/10 transition-all rounded-lg text-left flex items-center gap-4 disabled:opacity-50"
                   >
                      <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center group-hover:bg-aera-blue/20 group-hover:text-aera-blue transition-colors">
                         {loadingRole ? <Loader2 className="w-6 h-6 animate-spin" /> : <Code className="w-6 h-6" />}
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