
import React, { useEffect, useState } from 'react';
import { X, Zap, ArrowRight, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API } from '../../utils/api';
import { Agent } from '../../types';

interface AgentInstallModalLiveProps {
  agentId: string;
  open: boolean;
  onClose: () => void;
  onInstalled: (installedAgentId: string) => void;
}

const AgentInstallModalLive: React.FC<AgentInstallModalLiveProps> = ({ agentId, open, onClose, onInstalled }) => {
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (open && agentId) {
      setLoading(true);
      API.get(`/agents/${agentId}`)
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed');
          const data = await res.json();
          // Backend shape: { agent: {...} }
          setAgent(data?.agent ?? data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [agentId, open]);

  const handleInstall = async () => {
    setInstalling(true);
    try {
        const res = await API.post(`/agents/${agentId}/install`, {});
        if (res.ok) {
            const data = await res.json();
            // Simulate brief delay for effect
            setStep(2);
            setTimeout(() => {
                onInstalled(data.installed_agent_id);
            }, 2000);
        }
    } catch (e) {
        console.error("Install failed", e);
        setInstalling(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose}></div>
        <div className="relative bg-[#0F0F0F] border border-white/20 rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
            <div>
                <h2 className="text-xl font-bold flex items-center gap-2 text-white">
                    <Zap className="w-4 h-4 text-aera-green" /> Deploy Agent
                </h2>
                {agent && (
                    <p className="text-xs text-white/40 font-mono mt-1 uppercase tracking-wide">
                        {agent.name} // {agent.role}
                    </p>
                )}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-5 h-5 text-white/50 hover:text-white" />
            </button>
            </div>

            <div className="p-8 flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-aera-green" />
                    </div>
                ) : (
                    <>
                        {step === 1 && agent && (
                            <div className="space-y-8">
                                <div className="bg-aera-blue/10 border border-aera-blue/20 rounded-lg p-4 flex gap-4">
                                    <AlertCircle className="w-5 h-5 text-aera-blue shrink-0" />
                                    <p className="text-sm text-aera-blue/80">
                                        You are about to instantiate a new autonomous worker container. Resources will be allocated immediately.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-xs font-mono text-white/40 uppercase">Required Integrations</label>
                                    {/* Backend usually returns list of required scopes/integrations */}
                                    {agent.integrations?.map((integ, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-black rounded-lg border border-white/10">
                                            <div className="flex items-center gap-4">
                                                <div className="font-bold text-sm text-white">{integ}</div>
                                            </div>
                                            <span className="text-[10px] font-mono text-white/40">Will prompt after install</span>
                                        </div>
                                    ))}
                                    {(!agent.integrations || agent.integrations.length === 0) && (
                                        <div className="p-4 bg-black rounded-lg border border-white/10 text-white/40 font-mono text-sm">
                                            No external integrations required.
                                        </div>
                                    )}
                                </div>

                                <button 
                                    onClick={handleInstall} 
                                    disabled={installing}
                                    className="w-full bg-white text-black font-bold py-4 rounded-lg flex items-center justify-center gap-2 hover:bg-aera-green hover:scale-[1.02] transition-all mt-4 disabled:opacity-50 disabled:scale-100"
                                >
                                    {installing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                                    {installing ? 'ALLOCATING RESOURCES...' : 'INITIALIZE WORKER'}
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="text-center py-12 flex flex-col items-center animate-in fade-in">
                                <div className="w-16 h-16 rounded-full bg-aera-green/20 flex items-center justify-center mb-6">
                                    <CheckCircle2 className="w-8 h-8 text-aera-green" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2 text-white">Deployment Successful</h3>
                                <p className="text-white/50 font-mono text-sm">Redirecting to Control Center...</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    </div>
  );
};

export default AgentInstallModalLive;
