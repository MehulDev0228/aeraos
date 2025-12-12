import React from 'react';
import { Bot, Zap } from 'lucide-react';
import { Agent } from '../types';

interface AgentCardProps {
  agent: Agent;
  onInstall: (agent: Agent) => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, onInstall }) => {
  const isPink = agent.color === 'pink';
  const isGreen = agent.color === 'green';
  const isYellow = agent.color === 'yellow';
  
  const accentColorClass = isPink ? 'text-aera-pink' : isGreen ? 'text-aera-green' : isYellow ? 'text-aera-yellow' : 'text-aera-blue';
  const borderColorClass = isPink ? 'group-hover:border-aera-pink/50' : isGreen ? 'group-hover:border-aera-green/50' : isYellow ? 'group-hover:border-aera-yellow/50' : 'group-hover:border-aera-blue/50';
  const bgHoverClass = isPink ? 'group-hover:bg-aera-pink/5' : isGreen ? 'group-hover:bg-aera-green/5' : isYellow ? 'group-hover:bg-aera-yellow/5' : 'group-hover:bg-aera-blue/5';

  return (
    <div className={`bg-[#0A0A0A] border border-white/10 rounded-xl p-6 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl flex flex-col h-full ${borderColorClass} ${bgHoverClass}`}>
      <div className="flex justify-between items-start mb-5">
        <div className={`w-14 h-14 rounded-lg flex items-center justify-center bg-white/5 border border-white/5 ${borderColorClass} transition-colors`}>
          <Bot className={`w-7 h-7 ${accentColorClass}`} />
        </div>
        <div className={`font-mono text-[10px] font-bold border border-white/10 px-2 py-1 rounded bg-black uppercase tracking-wider ${accentColorClass}`}>
          {agent.pricing}
        </div>
      </div>
      
      <div className="mb-4">
        <h3 className="font-bold text-xl mb-1 text-white group-hover:text-white transition-colors">{agent.name}</h3>
        <div className="text-xs font-mono text-white/40 uppercase tracking-wide">{agent.role}</div>
      </div>
      
      <p className="text-sm text-white/60 mb-6 flex-1 leading-relaxed border-t border-dashed border-white/10 pt-4 mt-2">
        {agent.description}
      </p>
      
      <div className="flex items-center justify-between gap-4 mt-auto">
         <div className="text-[10px] font-mono text-white/30">
            {agent.installs} installs
         </div>
         <button 
           onClick={() => onInstall(agent)}
           className="bg-white text-black hover:bg-white/90 border border-transparent hover:scale-105 active:scale-95 py-2 px-6 rounded font-bold text-xs transition-all flex items-center gap-2 uppercase tracking-wide"
         >
            <Zap className="w-3 h-3 fill-black" /> Install
         </button>
      </div>
    </div>
  );
};

export default AgentCard;