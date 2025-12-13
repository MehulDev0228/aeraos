
import React, { useEffect, useState } from 'react';
import { Bot, Activity, Plus, Loader2 } from 'lucide-react';
import { API } from '../../utils/api';
import IntegrationRequirementsPanel from './IntegrationRequirementsPanel';
import RunAgentButtonLive from './RunAgentButtonLive';

interface InstalledAgentsListLiveProps {
  onRun?: (installedAgentId: string) => void;
  onDeployClick: () => void;
}

const InstalledAgentsListLive: React.FC<InstalledAgentsListLiveProps> = ({ onRun, onDeployClick }) => {
  const [installedAgents, setInstalledAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInstalled = async () => {
    try {
      const res = await API.get('/me/agents');
      if (res.ok) {
        const data = await res.json();
        // Backend shape: { installed_agents: [...] }
        const list = Array.isArray(data) ? data : data?.installed_agents;
        setInstalledAgents(Array.isArray(list) ? list : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstalled();
  }, []);

  if (loading) {
     return <div className="text-center py-12"><Loader2 className="w-6 h-6 text-white/30 animate-spin mx-auto" /></div>;
  }

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-aera-yellow" /> Active Workforce
            </h3>
            <span className="text-xs font-mono text-white/40">{installedAgents.length} RUNNING</span>
        </div>

        {installedAgents.length === 0 ? (
             <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
                <Bot className="w-12 h-12 text-white/10 mb-4" />
                <p className="text-white/40 mb-6 font-mono text-sm">No active agents deployed in this sector.</p>
                <button 
                    onClick={onDeployClick} 
                    className="border border-aera-yellow text-aera-yellow hover:bg-aera-yellow hover:text-black px-6 py-2 rounded font-bold text-sm transition-all"
                >
                    DEPLOY AGENT
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-4">
                {installedAgents.map((agent) => (
                    <div key={agent.installed_agent_id ?? agent.id} className="bg-[#0A0A0A] p-5 rounded-lg border border-white/10 hover:border-white/30 transition-all flex flex-col gap-4">
                        {/* Top Row: Info */}
                        <div className="flex justify-between items-start">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center">
                                    <Bot className="w-5 h-5 text-aera-green" />
                                </div>
                                <div>
                                    <div className="font-bold text-base text-white">{agent.agent?.name || agent.agent_definition?.name || 'Unknown Agent'}</div>
                                    <div className="text-xs text-white/40 font-mono">ID: {(agent.installed_agent_id ?? agent.id).slice(0,8)}</div>
                                </div>
                             </div>
                             
                             <div className="flex items-center gap-2">
                                <RunAgentButtonLive 
                                    installedAgentId={agent.installed_agent_id ?? agent.id} 
                                    onStarted={() => { if(onRun) onRun(agent.installed_agent_id ?? agent.id); }}
                                />
                             </div>
                        </div>

                        {/* Integration Status Panel */}
                        <div className="border-t border-white/5 pt-4">
                            <IntegrationRequirementsPanel installedAgentId={agent.installed_agent_id ?? agent.id} />
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default InstalledAgentsListLive;
