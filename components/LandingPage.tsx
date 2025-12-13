import React, { useRef, useEffect } from 'react';
import { ArrowRight, ArrowLeft, Bot, Layers, Cpu, Search, CheckCircle2, Globe, ShoppingBag, Download, Star, Terminal, Zap } from 'lucide-react';
import Section from './Section';
import WireframeGlobe from './WireframeGlobe';
import StartButton from './StartButton';
import LiveTerminal from './LiveTerminal';
import { AGENTS, MOCK_TASKS } from '../constants';

// Theme Colors
const COLORS = {
  green: '#00FF94',
  pink: '#FF00FF',
  yellow: '#FAFF00',
  blue: '#00C2FF'
};

interface LandingPageProps {
  onLaunch: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLaunch }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('opacity-100', 'translate-y-0');
                entry.target.classList.remove('opacity-0', 'translate-y-10');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element && containerRef.current) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollNext = () => {
    if (containerRef.current) {
      const height = window.innerHeight;
      containerRef.current.scrollBy({ top: height, behavior: 'smooth' });
    }
  };

  const scrollPrev = () => {
    if (containerRef.current) {
      const height = window.innerHeight;
      containerRef.current.scrollBy({ top: -height, behavior: 'smooth' });
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-black selection:bg-aera-green selection:text-black">
      
      {/* Fixed Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 md:px-12 pointer-events-none text-white mix-blend-difference animate-in slide-in-from-top-4 duration-700 delay-500 fill-mode-forwards opacity-0">
          <div 
            className="flex items-center gap-2 pointer-events-auto cursor-pointer group" 
            onClick={() => scrollToSection('hero')}
          >
            <Terminal className="w-5 h-5 text-aera-green group-hover:text-white transition-colors" />
            <span className="font-bold text-lg tracking-widest font-mono group-hover:text-aera-green transition-colors">AERA_OS</span>
          </div>
          
          <button 
            onClick={onLaunch}
            className="pointer-events-auto border border-white/20 bg-black/50 backdrop-blur-md px-6 py-2 rounded-full font-mono text-xs font-bold hover:bg-white hover:text-black hover:scale-105 transition-all flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-aera-green animate-pulse"></span>
            LOGIN_SYSTEM
          </button>
       </nav>

      {/* Scroll Container */}
      <div 
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar"
      >
        
        {/* SECTION 1: HERO */}
        <Section color={COLORS.green} id="hero">
          <div className="flex flex-col items-center justify-center h-full text-center px-4 relative max-w-6xl mx-auto perspective-1000">
            
            <h1 className="font-display text-[15vw] md:text-[12rem] leading-[0.85] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 drop-shadow-[0_0_35px_rgba(0,255,148,0.2)] uppercase select-none mt-12 md:mt-0 reveal-text">
              AERA
            </h1>
            
            <p className="font-mono text-lg md:text-3xl mt-8 max-w-4xl text-white font-medium reveal-text delay-200">
              The Operating System for <span className="text-aera-green inline-block hover:scale-105 transition-transform duration-300 cursor-default shadow-aera-green/50 drop-shadow-lg">Autonomous Workers</span>
            </p>

            {/* Clarity Hook */}
            <p className="font-display text-white/60 mt-6 text-base md:text-xl tracking-wide max-w-2xl border-t border-white/10 pt-6 reveal-text delay-300">
              Hire AI employees. No code. No workflows. <br className="md:hidden" />
              <span className="text-white font-bold glitch-hover inline-block">Connect &rarr; Run.</span>
            </p>

            <div className="mt-12 md:mt-16 flex flex-col items-center gap-6 reveal-text delay-500">
              <StartButton label="INITIALIZE" color={COLORS.green} onClick={onLaunch} />
              <div className="flex gap-6 text-xs font-mono text-white/50">
                <button onClick={onLaunch} className="hover:text-aera-green transition-colors underline decoration-transparent hover:decoration-aera-green underline-offset-4 duration-300">FOR DEVELOPERS</button>
                <button onClick={scrollNext} className="hover:text-aera-green transition-colors underline decoration-transparent hover:decoration-aera-green underline-offset-4 duration-300">SYSTEM ARCHITECTURE</button>
              </div>
            </div>
          </div>
        </Section>

        {/* SECTION 2: LAYER 1 - MARKETPLACE (Refined Split Layout) */}
        <Section color={COLORS.pink} id="marketplace">
           <div className="flex flex-col h-full w-full max-w-[1400px] mx-auto p-6 md:p-12 relative justify-center">
             
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center w-full relative z-10">
                
                {/* LEFT COLUMN: The "Terminal/List" UI */}
                <div className="lg:col-span-5 relative order-2 lg:order-1 scroll-reveal transition-all duration-1000 opacity-0 translate-y-10">
                    {/* Glow behind */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-aera-pink/20 blur-[120px] rounded-full pointer-events-none animate-pulse"></div>

                    <div className="relative bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(255,0,255,0.1)] group hover:border-aera-pink/50 transition-all duration-500">
                        {/* Header Bar */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
                            <div className="flex gap-2 opacity-50">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            </div>
                            <div className="bg-aera-pink text-black text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm">
                                MARKET_V1
                            </div>
                        </div>

                        {/* Agent List */}
                        <div className="p-4 space-y-3">
                            {AGENTS.slice(0, 3).map((agent, i) => (
                                <div key={i} className="group/item relative bg-[#090909] border border-white/10 hover:border-aera-pink/50 transition-all p-4 rounded flex items-center justify-between cursor-default hover:translate-x-1 duration-300">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center group-hover/item:bg-aera-pink group-hover/item:text-black transition-colors text-aera-pink duration-300">
                                            <Bot className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white text-base">{agent.name}</div>
                                            <div className="text-[10px] font-mono text-white/40 uppercase tracking-wide">{agent.role}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-mono font-bold text-aera-pink">{agent.pricing}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Typography */}
                <div className="lg:col-span-7 lg:pl-12 order-1 lg:order-2 text-left scroll-reveal transition-all duration-1000 delay-200 opacity-0 translate-y-10">
                    <div className="flex items-center gap-2 text-aera-pink font-mono mb-4 text-sm tracking-widest uppercase">
                        <ShoppingBag className="w-4 h-4" /> Layer 1
                    </div>

                    <h2 className="font-display text-6xl md:text-8xl font-black uppercase leading-[0.9] mb-8 tracking-tighter text-white">
                        The Agent <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-aera-pink to-purple-500">Marketplace</span>
                    </h2>

                    <div className="border-l-4 border-aera-pink pl-6 py-2 mb-12 space-y-2">
                        <p className="font-mono text-xl md:text-2xl text-white/80">
                            Discover digital employees. <br/>
                            Install with one click.
                        </p>
                        <p className="font-mono text-xl md:text-2xl font-bold text-aera-pink animate-pulse">
                            No Code. No API keys.
                        </p>
                    </div>

                    <div className="flex gap-6">
                         <div className="border border-white/10 bg-white/5 p-4 w-32 h-24 flex flex-col justify-between hover:border-aera-pink hover:bg-aera-pink/10 transition-all duration-500 cursor-crosshair">
                            <Globe className="w-5 h-5 text-white" />
                            <span className="text-[10px] font-mono text-white/60 uppercase">Global Access</span>
                         </div>
                         <div className="border border-white/10 bg-white/5 p-4 w-32 h-24 flex flex-col justify-between hover:border-aera-pink hover:bg-aera-pink/10 transition-all duration-500 cursor-crosshair">
                            <div className="text-white"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20V10M18 20V4M6 20v-4"/></svg></div>
                            <span className="text-[10px] font-mono text-white/60 uppercase">Creator Economy</span>
                         </div>
                    </div>
                </div>

             </div>
           </div>
        </Section>

        {/* SECTION 3: LAYER 2 - AERA OS PREVIEW */}
        <Section color={COLORS.yellow} id="os">
          <div className="flex flex-col h-full w-full max-w-7xl mx-auto p-6 md:p-12 items-center justify-center relative">
             <div className="text-center mb-12 scroll-reveal transition-all duration-1000 opacity-0 translate-y-10">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-aera-yellow/30 bg-aera-yellow/10 text-aera-yellow font-mono text-xs mb-6 animate-bounce">
                    <Cpu className="w-3 h-3" />
                    <span>LAYER 2 // EXECUTION ENGINE</span>
                 </div>
                 <h2 className="font-display text-5xl md:text-8xl font-black uppercase text-white mb-6 leading-[0.9]">
                    AERA <span className="text-aera-yellow drop-shadow-[0_0_15px_rgba(250,255,0,0.5)]">OS</span>
                 </h2>
                 <p className="font-mono text-xl text-white/80 max-w-2xl mx-auto">
                    Where your digital workforce lives. <br/>
                    Native execution. Memory. Scheduling.
                 </p>
             </div>
             
             {/* Live Terminal Visual */}
             <div className="w-full max-w-4xl relative z-10 scroll-reveal transition-all duration-1000 delay-200 opacity-0 scale-95">
                <div className="absolute -inset-4 bg-aera-yellow/20 blur-2xl rounded-full opacity-50 animate-pulse"></div>
                <LiveTerminal logs={MOCK_TASKS} height="h-80" className="shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/30 bg-black/90 backdrop-blur-sm" />
             </div>
          </div>
        </Section>

        {/* SECTION 4: CTA */}
        <Section color={COLORS.blue} id="cta">
             <div className="flex flex-col h-full w-full items-center justify-center p-8 text-center scroll-reveal transition-all duration-1000 opacity-0">
                <div className="mb-8 pointer-events-none scale-150">
                    <WireframeGlobe color={COLORS.blue} />
                </div>
                
                <h2 className="font-display text-5xl md:text-7xl font-bold uppercase mb-8 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60">
                    Ready to hire?
                </h2>
                
                <StartButton label="ACCESS TERMINAL" color={COLORS.blue} onClick={onLaunch} />
                
             </div>
        </Section>

        {/* Persistent Bottom Nav Controls */}
        <div className="fixed bottom-8 left-8 z-50 pointer-events-auto hidden md:block opacity-0 animate-in fade-in delay-1000 duration-1000 fill-mode-forwards">
            <button onClick={scrollPrev} className="p-3 bg-black/50 backdrop-blur-md border border-white/20 hover:border-white text-white transition-all group rounded-full hover:scale-110 active:scale-95">
                <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
        </div>
        <div className="fixed bottom-8 right-8 z-50 pointer-events-auto hidden md:block opacity-0 animate-in fade-in delay-1000 duration-1000 fill-mode-forwards">
             <button onClick={scrollNext} className="p-3 bg-black/50 backdrop-blur-md border border-white/20 hover:border-white text-white transition-all group rounded-full hover:scale-110 active:scale-95">
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;