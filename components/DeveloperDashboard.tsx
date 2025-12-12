import React, { useState } from 'react';
import { Terminal, Code, BarChart3, FileText, Plus, LogOut, ArrowUpRight, Box, DollarSign } from 'lucide-react';
import { DEV_STATS } from '../constants';

interface DeveloperDashboardProps {
  onLogout: () => void;
}

const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'BUILD' | 'ANALYTICS'>('BUILD');

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col md:flex-row font-sans selection:bg-aera-blue selection:text-white">
      
      {/* Sidebar Nav */}
      <div className="w-full md:w-64 border-r border-white/10 p-6 flex flex-col bg-black/50 backdrop-blur-md fixed md:relative z-20 h-16 md:h-screen">
         <div className="flex items-center gap-2 mb-8 md:mb-12">
            <Code className="w-6 h-6 text-aera-blue" />
            <span className="font-bold text-xl tracking-widest hidden md:inline">AERA_DEV</span>
         </div>

         <div className="flex flex-row md:flex-col gap-2 md:gap-4">
            <button 
               onClick={() => setActiveTab('BUILD')}
               className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'BUILD' ? 'bg-aera-blue text-black font-bold' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
            >
               <Box className="w-5 h-5" />
               <span className="hidden md:inline">Creator Hub</span>
            </button>
            <button 
               onClick={() => setActiveTab('ANALYTICS')}
               className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'ANALYTICS' ? 'bg-aera-blue text-black font-bold' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
            >
               <BarChart3 className="w-5 h-5" />
               <span className="hidden md:inline">Analytics</span>
            </button>
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all">
               <FileText className="w-5 h-5" />
               <span className="hidden md:inline">Documentation</span>
            </button>
         </div>

         <div className="mt-auto hidden md:block pt-8 border-t border-white/10">
            <button onClick={onLogout} className="flex items-center gap-2 text-xs font-mono text-white/40 hover:text-white transition-colors">
               <LogOut className="w-3 h-3" /> LOGOUT
            </button>
         </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-12 mt-16 md:mt-0 overflow-y-auto h-screen bg-[#050505]">
        
        {activeTab === 'BUILD' && (
           <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
              <div className="flex justify-between items-center mb-8">
                 <div>
                    <h1 className="text-3xl font-display font-bold">Creator Hub</h1>
                    <p className="text-white/50 font-mono text-sm">Build, test, and deploy agents to the marketplace.</p>
                 </div>
                 <button className="bg-aera-blue text-black px-4 py-2 rounded font-bold flex items-center gap-2 hover:bg-white transition-colors">
                    <Plus className="w-4 h-4" /> NEW AGENT
                 </button>
              </div>

              {/* My Agents List */}
              <div className="space-y-4">
                 <div className="text-xs font-mono text-white/40 uppercase mb-2">Deployed Agents</div>
                 
                 <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center justify-between group hover:border-aera-blue/50 transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-aera-blue/20 rounded-lg flex items-center justify-center text-aera-blue">
                          <Terminal className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="font-bold text-lg">CustomerSupport_v1</h3>
                          <div className="flex gap-2 text-xs font-mono text-white/50">
                             <span>v1.0.4</span>
                             <span>•</span>
                             <span className="text-aera-green">LIVE</span>
                          </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-8">
                       <div className="text-right hidden md:block">
                          <div className="text-xl font-bold">1,204</div>
                          <div className="text-[10px] text-white/40 uppercase">Installs</div>
                       </div>
                       <div className="text-right hidden md:block">
                          <div className="text-xl font-bold text-aera-green">$450.20</div>
                          <div className="text-[10px] text-white/40 uppercase">Earnings</div>
                       </div>
                       <button className="border border-white/20 hover:bg-white hover:text-black px-4 py-2 rounded text-xs font-bold transition-all">MANAGE</button>
                    </div>
                 </div>

                 {/* Draft */}
                 <div className="bg-white/5 border border-white/10 border-dashed rounded-xl p-6 flex items-center justify-between opacity-70">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-white/5 rounded-lg flex items-center justify-center text-white/30">
                          <Code className="w-6 h-6" />
                       </div>
                       <div>
                          <h3 className="font-bold text-lg">Untitled_Agent_02</h3>
                          <div className="flex gap-2 text-xs font-mono text-white/50">
                             <span>Draft</span>
                          </div>
                       </div>
                    </div>
                    <button className="text-xs font-bold text-white/50 hover:text-white transition-colors">CONTINUE EDITING</button>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'ANALYTICS' && (
           <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
               <h1 className="text-3xl font-display font-bold mb-8">Performance</h1>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {DEV_STATS.map(stat => (
                     <div key={stat.label} className="bg-white/5 border border-white/10 p-6 rounded-xl">
                        <div className="text-xs font-mono text-white/40 uppercase mb-2">{stat.label}</div>
                        <div className="text-3xl font-bold text-white">{stat.value}</div>
                     </div>
                  ))}
               </div>
               
               <div className="bg-black border border-white/20 rounded-xl p-8 flex items-center justify-center h-64 text-white/30 font-mono">
                  CHART_DATA_VISUALIZATION_PLACEHOLDER
               </div>
           </div>
        )}

      </div>
    </div>
  );
};

export default DeveloperDashboard;
