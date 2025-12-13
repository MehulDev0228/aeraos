import React, { useState } from 'react';
import { Search, Zap, Terminal, Cpu, LayoutGrid, LogOut, ArrowRight } from 'lucide-react';
import { Bot } from 'lucide-react'; // Re-import explicitly if needed or rely on existing imports
import { MOCK_TASKS } from '../constants'; // Keeping Mock Tasks for the system log as requested, only replacing specific blocks
import LiveTerminal from './LiveTerminal';
import MarketplaceAgentGridLive from './live/MarketplaceAgentGridLive';
import AgentInstallModalLive from './live/AgentInstallModalLive';
import InstalledAgentsListLive from './live/InstalledAgentsListLive';

interface UserDashboardProps {
  onLogout: () => void;
}

type Tab = 'MARKETPLACE' | 'OS';

const UserDashboard: React.FC<UserDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('MARKETPLACE');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('ALL');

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

                {/* Live Agent Grid */}
                <MarketplaceAgentGridLive 
                    category={activeCategory} 
                    onInstall={setSelectedAgentId} 
                />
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
                    {/* Active Agents Panel (Live) */}
                    <div className="lg:col-span-2 space-y-6">
                        <InstalledAgentsListLive 
                            onDeployClick={() => setActiveTab('MARKETPLACE')}
                            onRun={(id) => console.log('Run triggered for', id)}
                        />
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
                        {/* Keeping MOCK_TASKS for system logs as requested to only replace "Active Workforce" block, 
                            though LiveTerminal is capable of real logs if wired. */}
                        <LiveTerminal logs={MOCK_TASKS} height="h-[400px]" className="border-white/10 shadow-2xl" />
                    </div>
                </div>
            </div>
            )}
        </div>

        {/* Live Install Modal */}
        <AgentInstallModalLive 
            agentId={selectedAgentId || ''} 
            open={!!selectedAgentId} 
            onClose={() => setSelectedAgentId(null)}
            onInstalled={() => { 
                setSelectedAgentId(null); 
                setActiveTab('OS'); 
            }}
        />

      </div>
    </div>
  );
};

export default UserDashboard;