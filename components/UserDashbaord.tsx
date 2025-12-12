import React, { useState } from 'react';
import { Search, Bot, Zap, Clock, CheckCircle2, AlertCircle, X, Terminal, Cpu, LayoutGrid, Calendar, LogOut, ArrowRight, Activity, Plus } from 'lucide-react';
import { AGENTS, MOCK_TASKS } from '../constants';
import { Agent } from '../types';
import LiveTerminal from './LiveTerminal';
import AgentCard from './AgentCard';

interface UserDashboardProps {
  onLogout: () => void;
}

type Tab = 'MARKETPLACE' | 'OS';

const UserDashboard: React.FC<UserDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('MARKETPLACE');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [myAgents, setMyAgents] = useState<Agent[]>([]);
  const [onboardingStep, setOnboardingStep] = useState(0);

  const handleInstall = (agent: Agent) => {
    setSelectedAgent(agent);
    setOnboardingStep(1);
  };

  const completeOnboarding = () => {
    if (selectedAgent) {
      setMyAgents([...myAgents, selectedAgent]);
      setSelectedAgent(null);
      setOnboardingStep(0);
      setActiveTab('OS');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col md:flex-row font-sans selection:bg-aera-green selection:text-black overflow-hidden">
      
      {/* Sidebar Nav - Fixed */}
      <div className="w-full md:w-72 border-r border-white/10 flex flex-col bg-black/80 backdrop-blur-md fixed md:relative z-40 h-auto md:h-screen">
         <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-8 md:mb-12 select-none">
                <Terminal className="w-6 h-6 text-aera-green" />
                <span className="font-bold text-xl tracking-widest hidden md:inline">AERA_OS</span>
            </div>

            <div className="flex flex-row md:flex-col gap-2">
                <button 
                onClick={() => setActiveTab('MARKETPLACE')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium border ${activeTab === 'MARKETPLACE' ? 'bg-aera-pink/10 border-aera-pink text-aera-pink' : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'}`}
                >
                <LayoutGrid className="w-4 h-4" />
                <span className="md:inline">Marketplace</span>
                </button>
                <button 
                onClick={() => setActiveTab('OS')}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium border ${activeTab === 'OS' ? 'bg-aera-yellow/10 border-aera-yellow text-aera-yellow' : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'}`}
                >
                <Cpu className="w-4 h-4" />
                <span className="md:inline">Control Center</span>
                </button>
            </div>
         </div>

         {/* User Profile Snippet */}
         <div className="mt-auto hidden md:block p-6 border-t border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3 mb-4">
               <div className="w-8 h-8 rounded bg-gradient-to-br from-gray-700 to-black border border-white/20 flex items-center justify-center">
                  <div className="w-2 h-2 bg-aera-green rounded-full shadow-[0_0_10px_#00FF94]"></div>
               </div>
               <div>
                  <div className="text-xs font-bold uppercase tracking-wider">Operator</div>
                  <div className="text-[10px] font-mono text-aera-green">SYSTEM_ONLINE</div>
               </div>
            </div>
            <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 text-xs font-mono border border-white/10 hover:border-white/30 hover:bg-white/5 text-white/40 hover:text-white transition-all py-2 rounded">
               <LogOut className="w-3 h-3" /> DISCONNECT
            </button>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto h-[calc(100vh-60px)] md:h-screen bg-[#050505] relative scroll-smooth">
        
        {/* Decorative Grid BG for Content */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

        <div className="relative z-10 p-6 md:p-12 max-w-7xl mx-auto">
            
            {/* MARKETPLACE VIEW */}
            {activeTab === 'MARKETPLACE' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 tracking-tight">Agent Marketplace</h1>
                        <p className="text-white/50 font-mono text-sm border-l-2 border-aera-pink pl-3">Deploy autonomous workers to your infrastructure.</p>
                    </div>
                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                        <input 
                            type="text" 
                            placeholder="Search modules..." 
                            className="bg-black border border-white/20 rounded-full py-2.5 pl-10 pr-6 w-full md:w-80 text-sm focus:outline-none focus:border-aera-pink focus:ring-1 focus:ring-aera-pink transition-all placeholder:text-white/20"
                        />
                    </div>
                </div>

                {/* Categories */}
                <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar border-b border-white/10">
                    {['ALL', 'SALES', 'DEV', 'FINANCE', 'HR', 'CONTENT'].map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-5 py-2 rounded-full text-xs font-bold font-mono border transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-white text-black border-white' : 'border-white/10 bg-white/5 text-white/50 hover:text-white hover:border-white/30'}`}
                    >
                        {cat}
                    </button>
                    ))}
                </div>

                {/* Featured Banner */}
                {activeCategory === 'ALL' && (
                    <div className="bg-gradient-to-r from-[#1a051a] to-[#050f1a] border border-white/10 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between relative overflow-hidden group">
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
                        <div className="relative z-10 max-w-lg">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-aera-pink/30 bg-aera-pink/10 text-aera-pink font-mono text-[10px] mb-4 font-bold">
                                <Zap className="w-3 h-3" /> FEATURED AGENT
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">SalesForce Prime <span className="text-white/30">v2.0</span></h2>
                            <p className="text-white/60 mb-8 leading-relaxed">The world's most advanced autonomous sales representative. Now with enhanced natural language negotiation, multi-channel outreach, and CRM bi-directional syncing.</p>
                            <button className="bg-white text-black px-8 py-3 rounded font-bold hover:bg-aera-pink hover:scale-105 transition-all flex items-center gap-2">
                                VIEW DETAILS <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="relative z-10 mt-8 md:mt-0">
                             <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-tr from-aera-pink to-aera-blue blur-[60px] opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                             <Bot className="w-40 h-40 text-white/10 relative z-10 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                        </div>
                    </div>
                )}

                {/* Agent Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {AGENTS.filter(a => activeCategory === 'ALL' || a.category === activeCategory).map(agent => (
                        <AgentCard key={agent.id} agent={agent} onInstall={handleInstall} />
                    ))}
                </div>
            </div>
            )}

            {/* OS CONTROL CENTER VIEW */}
            {activeTab === 'OS' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-white/10 pb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-4xl font-display font-bold text-aera-yellow">Control Center</h1>
                            <div className="w-2 h-2 rounded-full bg-aera-green animate-pulse shadow-[0_0_10px_#00FF94]"></div>
                        </div>
                        <p className="text-white/50 font-mono text-sm">System resources verified. All systems nominal.</p>
                    </div>
                    <div className="text-right hidden md:block">
                        <div className="text-4xl font-display font-bold text-white">142</div>
                        <div className="text-[10px] font-mono uppercase text-white/40 tracking-wider">Tasks Executed (24h)</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Active Agents Panel */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold flex items-center gap-2 text-lg">
                                <Activity className="w-5 h-5 text-aera-yellow" /> Active Workforce
                            </h3>
                            {myAgents.length > 0 && <span className="text-xs font-mono text-white/40">{myAgents.length} RUNNING</span>}
                        </div>
                        
                        {myAgents.length === 0 ? (
                            <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
                                <Bot className="w-12 h-12 text-white/10 mb-4" />
                                <p className="text-white/40 mb-6 font-mono text-sm">No active agents deployed in this sector.</p>
                                <button 
                                    onClick={() => setActiveTab('MARKETPLACE')} 
                                    className="border border-aera-yellow text-aera-yellow hover:bg-aera-yellow hover:text-black px-6 py-2 rounded font-bold text-sm transition-all"
                                >
                                    DEPLOY AGENT
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {myAgents.map(agent => (
                                <div key={agent.id} className="group bg-[#0A0A0A] p-5 rounded-lg border border-white/10 hover:border-aera-yellow/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center">
                                                <Bot className={`w-5 h-5 ${agent.color === 'pink' ? 'text-aera-pink' : agent.color === 'green' ? 'text-aera-green' : 'text-aera-blue'}`} />
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-black rounded-full flex items-center justify-center">
                                                <div className="w-2 h-2 bg-aera-green rounded-full animate-pulse"></div>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="font-bold text-base">{agent.name}</div>
                                            <div className="text-xs text-white/40 font-mono flex items-center gap-2">
                                                {agent.role}
                                                <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                                                <span className="text-aera-yellow">High Load</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 md:gap-6 border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                                        <div className="hidden md:block text-right">
                                            <div className="text-xs font-mono text-white/30">UPTIME</div>
                                            <div className="text-sm font-bold">14h 22m</div>
                                        </div>
                                        <div className="flex gap-2 w-full md:w-auto">
                                            <button className="flex-1 md:flex-none border border-white/10 hover:bg-white hover:text-black text-xs font-bold py-2 px-4 rounded transition-colors">
                                                LOGS
                                            </button>
                                            <button className="flex-1 md:flex-none border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white text-xs font-bold py-2 px-4 rounded transition-colors">
                                                STOP
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* System Log */}
                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between mb-6">
                             <h3 className="font-bold flex items-center gap-2 text-lg">
                                <Terminal className="w-5 h-5 text-white/60" /> System Logs
                            </h3>
                             <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-white/20"></div>
                                <div className="w-2 h-2 rounded-full bg-white/20"></div>
                                <div className="w-2 h-2 rounded-full bg-white/20"></div>
                             </div>
                        </div>
                        <LiveTerminal logs={MOCK_TASKS} height="h-[400px]" className="border-white/10 shadow-2xl" />
                    </div>
                </div>
            </div>
            )}
        </div>

        {/* ONBOARDING MODAL */}
        {selectedAgent && (
           <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setSelectedAgent(null)}></div>
              <div className="relative bg-[#0F0F0F] border border-white/20 rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-200">
                 
                 {/* Modal Header */}
                 <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <div>
                       <h2 className="text-xl font-bold flex items-center gap-2">
                          <Zap className="w-4 h-4 text-aera-green" /> Deploy Agent
                       </h2>
                       <p className="text-xs text-white/40 font-mono mt-1 uppercase tracking-wide">
                          {selectedAgent.name} // {selectedAgent.role}
                       </p>
                    </div>
                    <button onClick={() => setSelectedAgent(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-5 h-5 text-white/50 hover:text-white" />
                    </button>
                 </div>
                 
                 <div className="p-8 flex-1 overflow-y-auto">
                    {onboardingStep === 1 && (
                       <div className="space-y-8">
                          <div className="bg-aera-blue/10 border border-aera-blue/20 rounded-lg p-4 flex gap-4">
                             <AlertCircle className="w-5 h-5 text-aera-blue shrink-0" />
                             <p className="text-sm text-aera-blue/80">Permissions required. This agent needs access to external APIs to function autonomously.</p>
                          </div>

                          <div className="space-y-3">
                             <label className="text-xs font-mono text-white/40 uppercase">Required Integrations</label>
                             {selectedAgent.integrations?.map((integ, idx) => (
                                <div key={integ} className="flex items-center justify-between p-4 bg-black rounded-lg border border-white/10 group hover:border-white/30 transition-all">
                                   <div className="flex items-center gap-4">
                                      <div className={`w-10 h-10 rounded flex items-center justify-center font-bold text-lg bg-[#222] text-white/40 group-hover:text-white transition-colors`}>
                                        {integ[0]}
                                      </div>
                                      <div>
                                          <div className="font-bold text-sm">{integ}</div>
                                          <div className="text-[10px] text-white/30 font-mono">Not Connected</div>
                                      </div>
                                   </div>
                                   <button className="text-xs border border-white/20 hover:bg-white hover:text-black px-4 py-2 rounded font-bold transition-all">
                                      CONNECT
                                   </button>
                                </div>
                             ))}
                          </div>

                          <button 
                            onClick={() => setOnboardingStep(2)} 
                            className="w-full bg-white text-black font-bold py-4 rounded-lg flex items-center justify-center gap-2 hover:bg-aera-green transition-colors mt-4"
                          >
                             INITIALIZE WORKER <ArrowRight className="w-4 h-4" />
                          </button>
                       </div>
                    )}

                    {onboardingStep === 2 && (
                       <div className="text-center py-12 flex flex-col items-center">
                          <div className="relative w-24 h-24 mb-8">
                             <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                             <div className="absolute inset-0 border-4 border-aera-green border-t-transparent rounded-full animate-spin"></div>
                             <Bot className="absolute inset-0 m-auto w-8 h-8 text-white animate-pulse" />
                          </div>
                          <h3 className="text-2xl font-bold mb-2">Deploying...</h3>
                          <div className="font-mono text-sm space-y-1 mb-8">
                              <p className="text-white/30">Allocating RAM...</p>
                              <p className="text-white/50">Syncing Knowledge Base...</p>
                              <p className="text-aera-green">Establishing Neural Link...</p>
                          </div>
                          <button onClick={completeOnboarding} className="text-xs text-white/30 hover:text-white border-b border-white/10 hover:border-white transition-all pb-0.5">
                             Skip Animation
                          </button>
                       </div>
                    )}
                 </div>
              </div>
           </div>
        )}

      </div>
    </div>
  );
};

export default UserDashboard;