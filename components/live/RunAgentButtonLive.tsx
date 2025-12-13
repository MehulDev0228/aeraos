
import React, { useState } from 'react';
import { Play, Loader2, Check } from 'lucide-react';
import { API } from '../../utils/api';

interface RunAgentButtonLiveProps {
  installedAgentId: string;
  onStarted?: (execId: string) => void;
}

const RunAgentButtonLive: React.FC<RunAgentButtonLiveProps> = ({ installedAgentId, onStarted }) => {
  const [status, setStatus] = useState<'IDLE' | 'STARTING' | 'RUNNING' | 'DONE'>('IDLE');

  const handleRun = async () => {
    setStatus('STARTING');
    try {
      const res = await API.post(`/agents/${installedAgentId}/execute`, {});
      if (res.ok) {
        const data = await res.json();
        const execId = data.execution_id;
        setStatus('RUNNING');
        if (onStarted) onStarted(execId);

        // Poll until finished (backend: GET /v1/executions/:id)
        const poll = async () => {
          try {
            const r = await API.get(`/executions/${execId}`);
            if (!r.ok) {
              setStatus('IDLE');
              return;
            }
            const payload = await r.json();
            const exec = payload?.execution ?? payload;
            const st = String(exec?.status ?? '').toLowerCase();
            if (st === 'pending' || st === 'running') {
              setTimeout(poll, 900);
              return;
            }
            setStatus('DONE');
            setTimeout(() => setStatus('IDLE'), 2000);
          } catch {
            setStatus('IDLE');
          }
        };

        setTimeout(poll, 600);
      } else {
        setStatus('IDLE');
      }
    } catch (e) {
      setStatus('IDLE');
    }
  };

  return (
    <button 
        onClick={handleRun}
        disabled={status !== 'IDLE'}
        className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all border ${
            status === 'RUNNING' ? 'border-aera-yellow text-aera-yellow bg-aera-yellow/10' :
            status === 'DONE' ? 'border-aera-green text-aera-green bg-aera-green/10' :
            'border-white/10 hover:bg-white hover:text-black text-white'
        }`}
    >
        {status === 'STARTING' || status === 'RUNNING' ? (
            <Loader2 className="w-3 h-3 animate-spin" />
        ) : status === 'DONE' ? (
            <Check className="w-3 h-3" />
        ) : (
            <Play className="w-3 h-3" />
        )}
        {status === 'IDLE' ? 'RUN TASK' : status}
    </button>
  );
};

export default RunAgentButtonLive;
