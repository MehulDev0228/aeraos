
import React, { useEffect, useState } from 'react';
import { Check, X, Link } from 'lucide-react';
import { API } from '../../utils/api';
import ConnectIntegrationButton from './ConnectIntegrationButton';

interface IntegrationRequirementsPanelProps {
  installedAgentId: string;
}

const IntegrationRequirementsPanel: React.FC<IntegrationRequirementsPanelProps> = ({ installedAgentId }) => {
  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequirements = async () => {
    try {
      const res = await API.get(`/me/agents/${installedAgentId}/integrations`);
      if (res.ok) {
        const data = await res.json();
        // Backend shape: { required_integrations: [...] }
        const list = Array.isArray(data) ? data : data?.required_integrations;
        const normalized = Array.isArray(list)
          ? list.map((r: any) => {
              const needs = !r.connected || (Array.isArray(r.missing_scopes) && r.missing_scopes.length > 0) || r.granted_to_agent === false;
              return {
                provider: String(r.provider_key ?? r.provider ?? ''),
                connected: !needs
              };
            })
          : [];
        setRequirements(normalized);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequirements();
  }, [installedAgentId]);

  if (loading) return <div className="h-4 w-24 bg-white/5 rounded animate-pulse"></div>;
  if (!requirements.length) return null;

  return (
    <div className="space-y-2">
        <div className="text-[10px] font-mono text-white/30 uppercase">Integrations</div>
        <div className="flex flex-wrap gap-2">
            {requirements.map((req, idx) => (
                <div key={idx} className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-mono ${req.connected ? 'border-aera-green/30 bg-aera-green/5 text-aera-green' : 'border-white/10 bg-black text-white/50'}`}>
                    {req.connected ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    <span className="uppercase">{req.provider}</span>
                    
                    {!req.connected && (
                        <ConnectIntegrationButton 
                            providerKey={req.provider} 
                            installedAgentId={installedAgentId} 
                            onDone={fetchRequirements} 
                        />
                    )}
                </div>
            ))}
        </div>
    </div>
  );
};

export default IntegrationRequirementsPanel;
