
import React, { useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { API } from '../../utils/api';
import AgentCard from '../AgentCard';
import { Agent } from '../../types';
import { AGENTS as MOCK_AGENTS } from '../../constants';

interface MarketplaceAgentGridLiveProps {
  category: string;
  onInstall: (agentId: string) => void;
}

function mapCatalogAgentToUiAgent(a: any): Agent {
  // Prefer keeping your existing UI metadata (pricing, installs, color, etc.) by matching on name.
  const match = MOCK_AGENTS.find((m) => m.name === a?.name);

  return {
    id: String(a?.id ?? match?.id ?? ''),
    name: String(a?.name ?? match?.name ?? 'Unknown'),
    role: String(match?.role ?? a?.short_tagline ?? a?.description ?? 'Autonomous Worker'),
    category: (match?.category ?? a?.category ?? 'DEV') as any,
    pricing: String(match?.pricing ?? '—'),
    installs: String(match?.installs ?? '—'),
    description: String(match?.description ?? a?.description ?? ''),
    color: (match?.color ?? 'green') as any,
    verified: Boolean(match?.verified ?? true),
    capabilities: match?.capabilities ?? [],
    integrations: match?.integrations ?? []
  };
}

const MarketplaceAgentGridLive: React.FC<MarketplaceAgentGridLiveProps> = ({ category, onInstall }) => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAgents = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await API.get('/agents');
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.agents;
          setAgents(Array.isArray(list) ? list.map(mapCatalogAgentToUiAgent) : []);
        } else {
          setError('Failed to load marketplace catalog.');
        }
      } catch (e) {
        setError('Network error: Unable to reach AERA servers.');
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  const filteredAgents = category === 'ALL' 
    ? agents 
    : agents.filter(a => a.category === category);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-white/30 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-aera-pink" />
        <span className="font-mono text-xs uppercase tracking-widest">Accessing Global Repository...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-red-500/30 bg-red-500/5 p-8 rounded-xl text-center">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-4" />
        <p className="text-red-400 font-mono text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
      {filteredAgents.map(agent => (
        <AgentCard key={agent.id} agent={agent} onInstall={() => onInstall(agent.id)} />
      ))}
      {filteredAgents.length === 0 && (
        <div className="col-span-full text-center py-20 text-white/30 font-mono text-sm border border-dashed border-white/10 rounded-xl">
           NO MODULES FOUND IN SECTOR [{category}]
        </div>
      )}
    </div>
  );
};

export default MarketplaceAgentGridLive;
