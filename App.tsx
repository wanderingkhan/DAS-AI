
import React, { useState, useEffect } from 'react';
import { InputForm } from './components/InputForm';
import { PlanDisplay } from './components/PlanDisplay';
import { Auth } from './components/Auth';
import { BrandInput, VibeCodeResponse } from './types';
import { generateContentPlan } from './services/geminiService';
import { 
  Sparkles, 
  AlertCircle, 
  ChevronRight, 
  History, 
  User as UserIcon, 
  Loader2, 
  Terminal,
  Activity,
  Cpu,
  Globe,
  Settings,
  X,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { GlassCard } from './components/GlassCard';
import { supabase, SavedPlan } from './supabase';
import { Session } from '@supabase/supabase-js';

const DASLogo = () => (
  <svg width="60" height="60" viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">
    <path d="M50 50L150 100L50 150V50Z" fill="url(#grad1)" />
    <path d="M150 100H170L175 105L170 110H150" fill="#06B6D4" />
    <path d="M200 60L260 170H140L200 60Z" fill="url(#grad1)" fillOpacity="0.8" />
    <path d="M280 60L350 60L280 110L350 120L310 170H280L320 125L260 115L280 60Z" fill="#ffffff" fillOpacity="0.9" />
    <path d="M310 95L350 135L280 180H350L310 95Z" fill="#06B6D4" />
    <defs>
      <linearGradient id="grad1" x1="50" y1="50" x2="260" y2="170" gradientUnits="userSpaceOnUse">
        <stop stopColor="#06B6D4" />
        <stop offset="1" stopColor="#3b82f6" />
      </linearGradient>
    </defs>
  </svg>
);

const SystemBadge = ({ icon: Icon, label, status }: { icon: any, label: string, status: 'active' | 'loading' | 'offline' }) => (
  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/40 border border-white/5">
    <Icon size={10} className={status === 'active' ? 'text-cyan-400' : status === 'loading' ? 'text-amber-400 animate-spin' : 'text-red-400'} />
    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">{label}</span>
    <div className={`w-1 h-1 rounded-full ${status === 'active' ? 'bg-cyan-400 shadow-[0_0_5px_rgba(6,182,212,0.8)]' : 'bg-slate-700'}`}></div>
  </div>
);

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [plan, setPlan] = useState<VibeCodeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedPlan[]>([]);
  const [systemTime, setSystemTime] = useState(new Date().toLocaleTimeString());
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSystemTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      if (currentSession) setShowAuthModal(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [session]);

  const fetchHistory = async () => {
    if (!supabase) return;
    try {
      const query = supabase
        .from('vibe_plans')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);
      
      if (session) {
        query.eq('user_id', session.user.id);
      } else {
        query.eq('user_id', "anonymous-operator");
      }

      const { data } = await query;
      if (data) setHistory(data);
    } catch (err) {
      console.warn("Vault access restricted:", err);
    }
  };

  const saveToVault = async (brandData: BrandInput, planData: VibeCodeResponse) => {
    if (!supabase) return;
    try {
      await supabase.from('vibe_plans').insert([{
        brand_name: brandData.brandName,
        brand_category: brandData.brandCategory,
        brand_tone: brandData.brandTone,
        primary_color: planData.brand_metadata?.primary_color || brandData.preferredColorOverride,
        plan_response: planData,
        user_id: session ? session.user.id : "anonymous-operator"
      }]);
      fetchHistory();
    } catch (err) {
      console.warn("Vault storage skipped:", err);
    }
  };

  const handleSubmit = async (data: BrandInput) => {
    setLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateContentPlan(data);
      setPlan(generatedPlan);
      await saveToVault(data, generatedPlan);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Strategic generation failed. Verify API configuration.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = (saved: SavedPlan) => {
    setPlan(saved.plan_response);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden bg-[#02040a] selection:bg-cyan-500/30">
      {/* Dynamic Background */}
      <div className="fixed top-[-20%] left-[-10%] w-[80vw] h-[80vw] rounded-full bg-cyan-900/10 blur-[180px] pointer-events-none animate-pulse duration-[10s]"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-blue-900/10 blur-[180px] pointer-events-none animate-pulse duration-[8s]" style={{ animationDelay: '2s' }}></div>

      {/* Auth Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[5000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setShowAuthModal(false)}></div>
          <div className="relative animate-in zoom-in-95 duration-300 w-full max-w-md">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 z-10 transition-all"
            >
              <X size={20} />
            </button>
            <Auth />
          </div>
        </div>
      )}

      {/* Top Meta Bar */}
      <div className="relative z-[60] bg-slate-950/80 border-b border-white/5 px-6 py-2 flex justify-between items-center backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity size={12} className="text-cyan-400 animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 terminal-text">Core Status: Optimal</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
             <SystemBadge icon={Globe} label="Neural Net" status="active" />
             <SystemBadge icon={Terminal} label="Uplink" status="active" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-600 terminal-text">{systemTime}</span>
          <div className="w-px h-3 bg-white/10"></div>
          <span className="text-[9px] font-black uppercase tracking-widest text-cyan-500/60 terminal-text">v2.5.0-ALPHA</span>
        </div>
      </div>

      <header className="relative z-50 py-12 md:py-16 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center group cursor-default">
            <div className="relative">
              <div className="absolute -inset-4 bg-cyan-500/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <DASLogo />
            </div>
            <div className="mt-6 text-center">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase italic leading-none group-hover:tracking-normal transition-all duration-700">
                Digital Ai Socials
              </h1>
              <p className="text-[10px] md:text-[12px] text-slate-500 font-bold uppercase tracking-[0.8em] mt-4 opacity-70 group-hover:text-cyan-400 transition-colors duration-500">
                Strategic Operations Console
              </p>
            </div>
        </div>

        {/* Interactive Status Profile */}
        <div className="absolute top-12 right-6 md:right-12">
          {session ? (
            <div className="flex items-center gap-4 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-2 pr-4 hover:border-cyan-500/40 transition-all group">
              <div className="w-11 h-11 rounded-[1.4rem] bg-slate-950 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-inner overflow-hidden relative">
                <ShieldCheck size={20} className="relative z-10" />
                <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/20 transition-all"></div>
              </div>
              <div className="hidden md:block text-left mr-2">
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-cyan-500/60 mb-0.5">Operator Authenticated</p>
                <p className="text-xs font-bold text-white tracking-tight uppercase truncate max-w-[120px]">
                  {session.user.email?.split('@')[0]}
                </p>
              </div>
              <button 
                onClick={handleSignOut}
                className="p-2.5 rounded-xl bg-red-500/5 hover:bg-red-500/20 text-red-500/40 hover:text-red-500 transition-all border border-transparent hover:border-red-500/20"
                title="Disconnect Uplink"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-4 bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-2 pr-6 hover:border-cyan-500/60 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] active:scale-95 transition-all group"
            >
              <div className="w-11 h-11 rounded-[1.4rem] bg-slate-950 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-inner group-hover:scale-110 transition-transform">
                <UserIcon size={20} className="relative z-10" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-cyan-500/60 mb-0.5">Operator Mode</p>
                <p className="text-xs font-bold text-white tracking-tight uppercase group-hover:text-cyan-400 transition-colors">Autonomous</p>
              </div>
            </button>
          )}
        </div>
      </header>

      <main className="relative z-10 px-4 md:px-8 max-w-[1500px] mx-auto py-12 md:py-16">
        <div className="space-y-24 animate-in fade-in slide-in-from-bottom-12 duration-1000">
          {error && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-10 py-6 rounded-[2.5rem] flex items-center gap-5 shadow-[0_20px_60px_rgba(239,68,68,0.1)]">
                    <div className="p-3 bg-red-500/20 rounded-2xl">
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-red-500/60 mb-1">System Exception</p>
                      <p className="text-sm font-bold tracking-tight">{error}</p>
                    </div>
                </div>
              </div>
          )}

          {!plan ? (
            <>
              <div className="relative">
                 <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-[12px] font-black uppercase tracking-[1em] text-white/5 whitespace-nowrap select-none">Autonomous Strategy Engine</div>
                 <InputForm onSubmit={handleSubmit} isLoading={loading} />
              </div>
              
              <div className="animate-in fade-in slide-in-from-bottom-16 duration-1000">
                <div className="flex items-center justify-between mb-12 px-4">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-slate-900/80 border border-white/10 rounded-2xl flex items-center justify-center text-slate-500 shadow-xl">
                      <History size={20} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-white italic">Recent Operations</h3>
                      <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em] mt-1">Global Strategy Archival</p>
                    </div>
                  </div>
                </div>
                
                {history.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {history.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => handleSelectHistory(item)}
                        className="group cursor-pointer bg-slate-950/20 backdrop-blur-3xl border border-white/5 rounded-[3rem] p-10 hover:bg-white/[0.05] transition-all duration-700 hover:border-cyan-500/20 hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] active:scale-[0.98] relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 -rotate-45 translate-x-20 -translate-y-20 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        
                        <div className="flex justify-between items-start mb-10">
                          <div className="w-16 h-16 rounded-[1.8rem] flex items-center justify-center border border-white/10 bg-slate-900 overflow-hidden shadow-2xl transition-transform duration-700 group-hover:scale-110" style={{ borderColor: `${item.primary_color}55` }}>
                            {item.plan_response.logoBase64 && (item.plan_response.logoBase64.startsWith('http') || item.plan_response.logoBase64.startsWith('data:')) ? (
                              <img src={item.plan_response.logoBase64} className="w-9 h-9 object-contain opacity-60 group-hover:opacity-100 transition-all duration-700" />
                            ) : (
                              <div className="w-5 h-5 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.4)] animate-pulse" style={{ backgroundColor: item.primary_color }}></div>
                            )}
                          </div>
                          <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center group-hover:border-cyan-500/40 group-hover:bg-cyan-500/10 transition-all duration-500 shadow-xl">
                            <ChevronRight size={16} className="text-slate-600 group-hover:text-cyan-400 transition-all duration-500 group-hover:translate-x-1" />
                          </div>
                        </div>
                        
                        <h4 className="text-xl font-black text-white uppercase tracking-tighter mb-2 group-hover:text-cyan-400 transition-colors duration-500">{item.brand_name}</h4>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{item.brand_category}</span>
                          <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                          <span className="text-[9px] text-cyan-500/60 font-black uppercase tracking-widest italic">{item.brand_tone}</span>
                        </div>
                        
                        <div className="mt-10 pt-8 border-t border-white/5 flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className="text-[8px] text-slate-700 font-black uppercase tracking-widest mb-1.5">Operational Date</span>
                            <span className="text-[11px] font-bold text-slate-400 terminal-text">{new Date(item.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 opacity-30">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="bg-slate-950/20 border border-dashed border-white/10 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center">
                        <History size={32} className="text-slate-800 mb-6" />
                        <div className="h-2 w-24 bg-slate-900 rounded-full mb-3"></div>
                        <div className="h-2 w-16 bg-slate-900 rounded-full"></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <PlanDisplay data={plan} onReset={() => setPlan(null)} />
          )}
        </div>
      </main>
      
      {/* Footer Meta */}
      <footer className="relative z-10 py-12 border-t border-white/5 mt-24 bg-slate-950/40">
        <div className="max-w-[1500px] mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex flex-col items-center md:items-start">
             <div className="flex items-center gap-2 mb-2">
               <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white italic">Digital Alteration Studio</span>
             </div>
             <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Global Creative Operations Hub &copy; 2024</p>
           </div>
           
           <div className="flex items-center gap-12">
             <div className="text-center md:text-right">
               <p className="text-[8px] font-black uppercase tracking-widest text-slate-700 mb-1">Compute Infrastructure</p>
               <p className="text-[9px] font-bold text-slate-500 italic uppercase">Distributed Neural Clusters</p>
             </div>
             <div className="h-10 w-px bg-white/5"></div>
             <div className="text-center md:text-right">
               <p className="text-[8px] font-black uppercase tracking-widest text-slate-700 mb-1">Security Protocol</p>
               <p className="text-[9px] font-bold text-slate-500 italic uppercase">AES-256 Quantum Shielded</p>
             </div>
           </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
