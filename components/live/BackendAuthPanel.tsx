
import React, { useState } from 'react';
import { Github, Command, Mail, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { API } from '../../utils/api';

interface BackendAuthPanelProps {
  onLoggedIn?: () => void;
  onError?: (message: string) => void;
}

const BackendAuthPanel: React.FC<BackendAuthPanelProps> = ({ onLoggedIn, onError }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSocialLogin = (provider: 'google' | 'github') => {
    // Redirect to backend auth route
    window.location.href = `/v1/auth/${provider}/login`;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const res = await API.post('/auth/email/start', { email });
      if (res.ok) {
        setMessage('Magic link sent. Check your inbox.');
      } else {
        const err = await res.json();
        if (onError) onError(err.message || 'Auth failed');
        setMessage('Failed to send link.');
      }
    } catch (err) {
      if (onError) onError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500 w-full">
      <div className="space-y-4">
         <button 
            onClick={() => handleSocialLogin('google')} 
            className="w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-3 hover:bg-gray-200 transition-all group rounded-sm"
         >
            <Command className="w-5 h-5" />
            <span>Continue with Google</span>
         </button>
         
         <button 
            onClick={() => handleSocialLogin('github')} 
            className="w-full flex items-center justify-center gap-3 bg-white/5 border border-white/20 text-white font-bold py-3 hover:bg-white/10 transition-all rounded-sm"
         >
            <Github className="w-5 h-5" />
            <span>Continue with GitHub</span>
         </button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#050505] px-2 text-white/30 font-mono">Or using Magic Link</span>
        </div>
      </div>

      <form onSubmit={handleEmailLogin} className="space-y-4">
         <div className="space-y-1">
            <input 
               type="email" 
               required
               value={email}
               onChange={(e) => setEmail(e.target.value)}
               placeholder="operative@aera.os"
               className="w-full bg-black border border-white/20 rounded-sm px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-aera-green focus:ring-1 focus:ring-aera-green transition-all font-mono text-sm"
            />
         </div>
         <button 
            disabled={loading}
            className="w-full bg-aera-green/10 border border-aera-green/50 text-aera-green font-bold py-3 hover:bg-aera-green hover:text-black transition-all rounded-sm flex items-center justify-center gap-2 disabled:opacity-50"
         >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {loading ? 'TRANSMITTING...' : 'SEND MAGIC LINK'}
         </button>
      </form>

      {message && (
        <div className="bg-white/5 border border-white/10 p-3 rounded flex items-center gap-2 text-xs font-mono text-aera-green">
            <AlertCircle className="w-4 h-4" /> {message}
        </div>
      )}
    </div>
  );
};

export default BackendAuthPanel;
