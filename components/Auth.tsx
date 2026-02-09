
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { GlassCard } from './GlassCard';
import { Mail, Lock, Loader2, LogIn, UserPlus, AlertCircle, ShieldCheck, Wifi, WifiOff, CheckCircle2 } from 'lucide-react';

export const Auth: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isClientReady, setIsClientReady] = useState(false);

  useEffect(() => {
    if (supabase) {
      setIsClientReady(true);
    }
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError("Uplink Offline: Verify Supabase project credentials.");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (signUpError) throw signUpError;
        if (data.user && !data.session) {
          setMessage('Check your inbox for a verification link.');
          setIsSignUp(false);
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
    } catch (err: any) {
      setError(err.message || 'Authentication sequence failed');
    } finally {
      setLoading(false);
    }
  };

  const inputContainerClass = "relative group z-30";
  const inputClass = "w-full bg-slate-900 border-2 border-white/20 rounded-2xl px-12 py-4 focus:outline-none focus:ring-4 focus:ring-cyan-500/20 focus:border-cyan-500 text-white text-sm placeholder-slate-500 transition-all shadow-2xl block";
  const iconClass = "absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 z-40 transition-colors pointer-events-none";

  return (
    <div className="relative z-[2000]">
      <GlassCard className="max-w-md w-full !p-10 !rounded-[2.5rem] border-white/20 relative shadow-[0_60px_120px_-20px_rgba(0,0,0,1)] bg-slate-950 backdrop-blur-3xl">
        
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20">
            {isSignUp ? <UserPlus className="text-cyan-400 w-6 h-6" /> : <ShieldCheck className="text-cyan-400 w-6 h-6" />}
          </div>
          <div className="text-left">
            <h2 className="text-xl font-black text-white tracking-tighter uppercase italic leading-none">
              {isSignUp ? 'Deploy ID' : 'Auth Protocol'}
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1.5">
              Secure Identity Handshake
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-2xl text-[10px] font-bold flex items-start gap-3">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-2xl text-[10px] font-bold flex items-start gap-3">
            <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div className={inputContainerClass}>
            <Mail className={iconClass} />
            <input
              type="email"
              placeholder="Operator Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
              autoComplete="email"
            />
          </div>

          <div className={inputContainerClass}>
            <Lock className={iconClass} />
            <input
              type="password"
              placeholder="Access Key"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              required
              minLength={6}
              autoComplete={isSignUp ? "new-password" : "current-password"}
            />
          </div>

          <button
            disabled={loading || !isClientReady}
            type="submit"
            className="w-full py-4 rounded-[1.5rem] bg-white text-slate-950 font-black text-[11px] uppercase tracking-[0.3em] transition-all hover:bg-cyan-400 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 disabled:opacity-20 shadow-2xl group mt-6"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : isSignUp ? <><UserPlus size={16} /> Deploy</> : <><LogIn size={16} /> Init Sequence</>}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null); }}
            className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-white transition-all underline underline-offset-4 decoration-white/10"
          >
            {isSignUp ? 'Existing Identity? Login' : 'No Identification? Register'}
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
