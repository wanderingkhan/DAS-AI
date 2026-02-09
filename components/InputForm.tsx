import React, { useState, useCallback } from 'react';
import { BrandCategory, BrandInput, BrandTone, PrimaryGoal, PLATFORMS_LIST } from '../types';
import { GlassCard } from './GlassCard';
import { Upload, Calendar, Loader2, Type as TypeIcon, Palette, Check, Image as ImageIcon, X, Layout, Smartphone, Maximize, Instagram } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: BrandInput) => void;
  isLoading: boolean;
}

const GOOGLE_FONTS = [
  "Roboto", "Montserrat", "Lato", "Poppins", "Source Sans Pro", "Oswald", "Raleway", "Inter"
].sort();

const POST_TYPES_OPTIONS = ["Graphics Post", "Text With Graphics", "Motion Graphics", "Creative Post"];

const ASPECT_RATIO_OPTIONS = [
  { label: "1:1 Square", value: "1:1" },
  { label: "4:5 Portrait", value: "4:5" },
  { label: "9:16 Vertical", value: "9:16" },
  { label: "16:9 Cinema", value: "16:9" }
];

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<BrandInput>({
    brandName: '',
    brandCategory: BrandCategory.EcommerceFashion,
    businessDescription: '',
    primaryAudience: '',
    brandTone: BrandTone.Professional,
    primaryGoal: PrimaryGoal.BrandAwareness,
    language: 'en',
    startDate: new Date().toISOString().split('T')[0],
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    platforms: ['Instagram', 'LinkedIn'],
    logoImage: null,
    titleFont: '',
    bodyFont: '',
    preferredColorOverride: '#06b6d4',
    includeLogoOnPosts: true,
    preferredPostTypes: [...POST_TYPES_OPTIONS],
    includeInstagramStories: true,
    preferredAspectRatios: ["1:1", "4:5", "9:16"]
  });

  const extractColorFromImage = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        canvas.width = 10; canvas.height = 10;
        ctx.drawImage(img, 0, 0, 10, 10);
        const imageData = ctx.getImageData(0, 0, 10, 10).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < imageData.length; i += 4) {
          if (imageData[i+3] > 128) {
            r += imageData[i]; g += imageData[i+1]; b += imageData[i+2]; count++;
          }
        }
        if (count > 0) {
          const hex = "#" + ((1 << 24) + (Math.floor(r/count) << 16) + (Math.floor(g/count) << 8) + Math.floor(b/count)).toString(16).slice(1);
          setFormData(prev => ({ ...prev, preferredColorOverride: hex }));
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleToggle = (key: 'preferredPostTypes' | 'preferredAspectRatios' | 'platforms', val: string) => {
    setFormData(prev => {
      const list = prev[key] as string[];
      if (list.includes(val)) {
        if (list.length <= 1 && key !== 'platforms') return prev;
        return { ...prev, [key]: list.filter(i => i !== val) };
      }
      return { ...prev, [key]: [...list, val] };
    });
  };

  const inputClass = "w-full bg-slate-900/40 rounded-2xl px-5 py-4 border border-white/5 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 text-sm text-white placeholder-slate-600 transition-all duration-300";
  const labelClass = "block text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-slate-500 ml-1";

  return (
    <GlassCard className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700">
      <header className="mb-10 text-center">
        <h2 className="text-2xl font-black text-white tracking-tight uppercase italic">Configuration Engine</h2>
        <p className="text-[9px] text-slate-600 font-bold uppercase tracking-[0.4em] mt-2">Initialize 30-Day Campaign Parameters</p>
      </header>
      
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className={labelClass}>Brand Identity</label>
              <input required type="text" name="brandName" value={formData.brandName} onChange={handleChange} className={inputClass} placeholder="e.g. Kinetic Labs" />
            </div>
            <div>
              <label className={labelClass}>Market Sector</label>
              <select name="brandCategory" value={formData.brandCategory} onChange={handleChange} className={`${inputClass} appearance-none`}>
                {Object.values(BrandCategory).map(cat => <option key={cat} value={cat} className="bg-slate-950">{cat}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Mission Context</label>
              <textarea required name="businessDescription" value={formData.businessDescription} onChange={handleChange} rows={4} className={`${inputClass} resize-none`} placeholder="Provide a detailed core mission..." />
            </div>
          </div>

          <div className="space-y-6">
            <label className={labelClass}>Brand Asset & Color</label>
            <div className="bg-slate-950/40 rounded-3xl p-8 border border-white/5 flex flex-col items-center justify-center relative hover:border-cyan-500/20 transition-all min-h-[160px]">
              <input type="file" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) { setFormData(p => ({...p, logoImage: e.target.files![0]})); extractColorFromImage(e.target.files![0]); }}} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
              {formData.logoImage ? (
                <div className="text-center animate-in zoom-in">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Check className="text-cyan-400 w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-300">{formData.logoImage.name}</p>
                </div>
              ) : (
                <div className="text-center text-slate-500">
                  <Upload className="w-8 h-8 mx-auto mb-3 opacity-30" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Drop Primary Logo</p>
                </div>
              )}
            </div>
            <div className="bg-slate-950/40 rounded-3xl p-5 border border-white/5 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Brand Anchor</span>
              <div className="flex items-center gap-4">
                <input type="text" value={formData.preferredColorOverride} onChange={handleChange} name="preferredColorOverride" className="bg-transparent text-[10px] font-mono font-bold text-slate-400 border-none w-20 text-right focus:ring-0" />
                <div className="w-8 h-8 rounded-lg shadow-xl border border-white/10" style={{ backgroundColor: formData.preferredColorOverride }}></div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-8 bg-slate-950/20 p-8 rounded-[2rem] border border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className={labelClass}>Deployment Hubs</label>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS_LIST.map(p => (
                  <button key={p} type="button" onClick={() => handleToggle('platforms', p)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${formData.platforms.includes(p) ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_5px_15px_rgba(6,182,212,0.2)]' : 'bg-white/5 text-slate-500 border-white/5 hover:bg-white/10'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <label className={labelClass}>Active Post Formats</label>
              <div className="grid grid-cols-2 gap-2">
                {POST_TYPES_OPTIONS.map(t => (
                  <button key={t} type="button" onClick={() => handleToggle('preferredPostTypes', t)} className={`p-3 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all text-center ${formData.preferredPostTypes.includes(t) ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-white/5 text-slate-600 border-white/5'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <button disabled={isLoading} type="submit" className={`w-full py-8 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.4em] transition-all duration-500 ${isLoading ? 'bg-slate-800 text-slate-700 cursor-not-allowed' : 'bg-white text-slate-950 hover:bg-cyan-400 hover:scale-[1.01]'}`}>
          {isLoading ? <span className="flex items-center justify-center gap-3"><Loader2 className="animate-spin w-4 h-4" /> Orchestrating Logic</span> : 'Generate 30-Day Strategy'}
        </button>
      </form>
    </GlassCard>
  );
};