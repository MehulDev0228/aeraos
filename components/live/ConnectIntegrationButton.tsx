
import React, { useState } from 'react';
import { API } from '../../utils/api';
import { Loader2 } from 'lucide-react';

interface ConnectIntegrationButtonProps {
  providerKey: string;
  installedAgentId: string;
  onDone: () => void;
}

const ConnectIntegrationButton: React.FC<ConnectIntegrationButtonProps> = ({ providerKey, installedAgentId, onDone }) => {
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
        const res = await API.post(`/integrations/${providerKey}/connect`, { installed_agent_id: installedAgentId });
        if (res.ok) {
            const { authorization_url } = await res.json();
            // Open auth window
            const width = 600;
            const height = 700;
            const left = (window.innerWidth - width) / 2;
            const top = (window.innerHeight - height) / 2;
            
            const popup = window.open(
                authorization_url, 
                `Connect ${providerKey}`, 
                `width=${width},height=${height},top=${top},left=${left}`
            );

            // Poll for closure
            const timer = setInterval(() => {
                if (popup && popup.closed) {
                    clearInterval(timer);
                    setLoading(false);
                    onDone();
                }
            }, 1000);
        }
    } catch(e) {
        setLoading(false);
    }
  };

  return (
    <button 
        onClick={handleConnect}
        disabled={loading}
        className="ml-2 hover:text-white underline decoration-dotted underline-offset-2 disabled:opacity-50"
    >
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Connect'}
    </button>
  );
};

export default ConnectIntegrationButton;
