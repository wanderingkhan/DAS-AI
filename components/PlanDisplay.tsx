
import React, { useState, useEffect } from 'react';
import { VibeCodeResponse, SocialPost, PLATFORMS_LIST } from '../types';
import { GlassCard } from './GlassCard';
import { generatePostImage, generatePostVideo, generateDesignGraphic } from '../services/geminiService';
import { 
  Download, 
  Instagram, 
  Linkedin, 
  Twitter, 
  Facebook, 
  Youtube, 
  Video, 
  Image as ImageIcon, 
  Sparkles,
  Loader2,
  AlertCircle,
  FileText,
  Save,
  Filter,
  CheckCircle2,
  Upload,
  Pencil,
  Type as TypeIcon,
  RefreshCw,
  Palette,
  Smartphone,
  Maximize,
  Cloud
} from 'lucide-react';

interface PlanDisplayProps {
  data: VibeCodeResponse;
  onReset: () => void;
}

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ data, onReset }) => {
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [editableSchedule, setEditableSchedule] = useState<SocialPost[]>(data.schedule);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const [generatedImages, setGeneratedImages] = useState<Record<number, string>>({});
  const [isGeneratingImg, setIsGeneratingImg] = useState<Record<number, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<number, string>>({});

  const [generatedGraphics, setGeneratedGraphics] = useState<Record<number, string>>({});
  const [isGeneratingGraphic, setIsGeneratingGraphic] = useState<Record<number, boolean>>({});
  const [graphicErrors, setGraphicErrors] = useState<Record<number, string>>({});

  const [generatedVideos, setGeneratedVideos] = useState<Record<number, string>>({});
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<Record<number, boolean>>({});
  const [videoErrors, setVideoErrors] = useState<Record<number, string>>({});
  const [videoSourceImage, setVideoSourceImage] = useState<Record<number, File | null>>({});

  useEffect(() => {
    if (showSavedToast) {
      const timer = setTimeout(() => setShowSavedToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showSavedToast]);

  const handleEditChange = (field: keyof SocialPost, value: string) => {
    const updated = [...editableSchedule];
    if (field === 'hashtags') {
      updated[selectedDay] = { ...updated[selectedDay], hashtags: value.split(' ').filter(t => t.startsWith('#')) };
    } else {
      updated[selectedDay] = { ...updated[selectedDay], [field]: value as any };
    }
    setEditableSchedule(updated);
  };

  const filteredIndices = editableSchedule
    .map((post, idx) => ({ post, idx }))
    .filter(({ post }) => {
      const matchP = platformFilter === 'All' || post.platforms.some(p => p.toLowerCase().includes(platformFilter.toLowerCase()));
      const matchT = typeFilter === 'All' || post.post_type === typeFilter;
      return matchP && matchT;
    })
    .map(({ idx }) => idx);

  const currentPost = editableSchedule[selectedDay];

  const getTypeIcon = (type: string) => {
    const t = type.toLowerCase();
    if(t.includes('story')) return <Smartphone size={14} className="text-orange-400" />;
    if(t.includes('motion')) return <Video size={14} className="text-pink-400" />;
    if(t.includes('text')) return <TypeIcon size={14} className="text-purple-400" />;
    if(t.includes('creative')) return <Palette size={14} className="text-emerald-400" />;
    return <ImageIcon size={14} className="text-blue-400" />;
  };

  const uniqueTypes = Array.from(new Set(editableSchedule.map(p => p.post_type))).sort();

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-1000">
      {showSavedToast && (
        <div className="fixed top-12 right-12 z-50 bg-emerald-500 text-slate-950 px-6 py-3 rounded-full font-black text-[10px] uppercase tracking-widest shadow-2xl animate-in slide-in-from-right-8">
            <div className="flex items-center gap-2"><CheckCircle2 size={16} /> Strategy Cached</div>
        </div>
      )}

      {/* Control Strip */}
      <GlassCard className="!p-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
          <div className="text-left">
            <h2 className="text-lg font-black text-white italic tracking-tighter uppercase">Campaign Ecosystem</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">{data.brand_metadata?.name || 'Live Project'}</p>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                <Cloud size={10} className="text-cyan-400 animate-pulse" />
                <span className="text-[7px] font-black uppercase tracking-[0.2em] text-cyan-500/60">Cloud Synced</span>
              </div>
            </div>
          </div>
          <div className="h-6 w-[1px] bg-white/10"></div>
          {data.logo_analysis && (
            <div className="flex gap-2">
              {data.logo_analysis.colors.map((c, i) => <div key={i} className="w-6 h-6 rounded-full border border-slate-900" style={{ backgroundColor: c }} />)}
            </div>
          )}
        </div>
        <div className="flex gap-4">
          <button onClick={onReset} className="text-[9px] font-black uppercase tracking-widest text-slate-600 hover:text-red-400 transition-colors px-4">Terminate Engine</button>
          <button className="bg-white text-slate-950 px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-all flex items-center gap-2">
            <FileText size={14} /> Export Plan
          </button>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-4">
           <div className="bg-slate-950/30 backdrop-blur-xl p-6 rounded-[2rem] border border-white/5 space-y-4">
              <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-[0.3em] text-slate-600 pb-2 border-b border-white/5">
                <span>Sequence View</span>
                <span>{filteredIndices.length} posts</span>
              </div>
              <div className="space-y-2">
                <select value={platformFilter} onChange={e => setPlatformFilter(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-xl px-4 py-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest outline-none">
                  <option value="All">All Hubs</option>
                  {PLATFORMS_LIST.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="w-full bg-slate-900/50 border border-white/5 rounded-xl px-4 py-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest outline-none">
                  <option value="All">All Formats</option>
                  {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
           </div>

           <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredIndices.map(idx => (
                <button 
                  key={idx} 
                  onClick={() => setSelectedDay(idx)}
                  className={`w-full p-4 rounded-2xl text-left transition-all duration-300 border flex items-center justify-between group ${
                    selectedDay === idx ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="space-y-1">
                    <p className={`text-[8px] font-black tracking-widest ${selectedDay === idx ? 'text-cyan-400' : 'text-slate-600'}`}>DAY {(idx + 1).toString().padStart(2, '0')}</p>
                    <p className={`text-xs font-bold truncate max-w-[120px] ${selectedDay === idx ? 'text-white' : 'text-slate-400'}`}>{editableSchedule[idx].file_name.split('.')[0]}</p>
                  </div>
                  <div className="opacity-40 group-hover:opacity-100 transition-opacity">
                    {getTypeIcon(editableSchedule[idx].post_type)}
                  </div>
                </button>
              ))}
           </div>
        </div>

        {/* Editor Main */}
        <div className="lg:col-span-9">
          <GlassCard className="!p-10 !rounded-[3rem] min-h-[800px] relative overflow-hidden">
            <div className="absolute top-[-2rem] right-[-2rem] text-[15rem] font-black text-white/[0.03] pointer-events-none select-none italic">
              {(selectedDay + 1).toString().padStart(2, '0')}
            </div>

            <div className="relative z-10 space-y-12">
              <div className="flex justify-between items-center gap-6">
                <div className="flex flex-wrap gap-2">
                  {currentPost.platforms.map((p, i) => <div key={i} className="bg-slate-950 border border-white/5 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">{p}</div>)}
                  <div className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest">{currentPost.post_type}</div>
                </div>
                <button onClick={() => setShowSavedToast(true)} className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2">
                  <Save size={14} /> Commit Changes
                </button>
              </div>

              <div className="space-y-4">
                <label className="text-[9px] font-black uppercase tracking-[0.4em] text-cyan-400 flex items-center gap-2"><Sparkles size={14} /> Visual Directive</label>
                <div className="bg-slate-950/40 p-8 rounded-[2rem] border border-white/5 focus-within:border-cyan-500/30 transition-all duration-500">
                  <textarea value={currentPost.visual_instruction} onChange={e => handleEditChange('visual_instruction', e.target.value)} className="w-full bg-transparent text-lg font-medium text-slate-200 leading-relaxed outline-none resize-none" rows={3} />
                  <div className="mt-8 pt-6 border-t border-white/5 flex gap-8">
                    <div className="space-y-1">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-1"><Maximize size={10} /> Dimensions</p>
                      <select value={currentPost.aspect_ratio} onChange={e => handleEditChange('aspect_ratio', e.target.value)} className="bg-transparent text-white font-bold text-xs outline-none cursor-pointer">
                        <option value="1:1" className="bg-slate-950">1:1 Square</option>
                        <option value="4:5" className="bg-slate-950">4:5 Portrait</option>
                        <option value="9:16" className="bg-slate-950">9:16 Vertical</option>
                        <option value="16:9" className="bg-slate-950">16:9 Cinema</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pro Synthesis Tools */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { id: 'img', label: 'Visual Synth', icon: ImageIcon, color: 'blue', state: isGeneratingImg[selectedDay], result: generatedImages[selectedDay], action: () => {
                    const day = selectedDay; setIsGeneratingImg(p => ({...p, [day]: true}));
                    generatePostImage(currentPost.visual_instruction, currentPost.aspect_ratio, data.brand_metadata?.primary_color, data.brand_metadata?.tone, data.logoBase64, data.logoMimeType)
                    .then(url => setGeneratedImages(p => ({...p, [day]: url}))).catch(e => setImgErrors(p => ({...p, [day]: e.message}))).finally(() => setIsGeneratingImg(p => ({...p, [day]: false})));
                  }},
                  { id: 'design', label: 'Layout Synth', icon: Palette, color: 'purple', state: isGeneratingGraphic[selectedDay], result: generatedGraphics[selectedDay], action: () => {
                    const day = selectedDay; setIsGeneratingGraphic(p => ({...p, [day]: true}));
                    generateDesignGraphic(currentPost.engagement_hook, currentPost.visual_instruction, currentPost.aspect_ratio, data.logo_analysis?.colors[0] || '#06b6d4', data.brand_metadata?.tone || 'Professional', data.logo_analysis?.font || 'Inter', data.logoBase64, data.logoMimeType)
                    .then(url => setGeneratedGraphics(p => ({...p, [day]: url}))).catch(e => setGraphicErrors(p => ({...p, [day]: e.message}))).finally(() => setIsGeneratingGraphic(p => ({...p, [day]: false})));
                  }},
                  { id: 'video', label: 'Motion Synth', icon: Video, color: 'pink', state: isGeneratingVideo[selectedDay], result: generatedVideos[selectedDay], action: () => {
                    const day = selectedDay; setIsGeneratingVideo(p => ({...p, [day]: true}));
                    generatePostVideo(currentPost.visual_instruction, currentPost.aspect_ratio, videoSourceImage[day] || undefined)
                    .then(url => setGeneratedVideos(p => ({...p, [day]: url}))).catch(e => setVideoErrors(p => ({...p, [day]: e.message}))).finally(() => setIsGeneratingVideo(p => ({...p, [day]: false})));
                  }}
                ].map((tool) => (
                  <div key={tool.id} className="bg-slate-950/40 rounded-[2.5rem] p-6 border border-white/5 space-y-5 hover:border-white/10 transition-all">
                    <h4 className={`text-[9px] font-black uppercase tracking-widest text-${tool.color}-400/60 flex items-center gap-2`}><tool.icon size={12} /> {tool.label}</h4>
                    <div className="h-40 relative">
                      {tool.result ? (
                        tool.id === 'video' ? <video src={tool.result} className="w-full h-full object-cover rounded-2xl border border-white/5" controls /> :
                        <div className="group/res relative w-full h-full rounded-2xl overflow-hidden border border-white/5">
                          <img src={tool.result} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/res:opacity-100 transition-opacity flex items-center justify-center gap-2">
                             <button onClick={tool.action} className="p-2 bg-white/10 hover:bg-white/20 rounded-full"><RefreshCw size={16} /></button>
                             <a href={tool.result} download className="p-2 bg-white text-slate-950 rounded-full"><Download size={16} /></a>
                          </div>
                        </div>
                      ) : (
                        <button onClick={tool.action} disabled={tool.state} className="w-full h-full border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-white/[0.02] transition-all">
                          {tool.state ? <Loader2 className="animate-spin text-slate-600" size={20} /> : <tool.icon className="text-slate-700" size={20} />}
                          <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{tool.state ? 'Synthesizing' : 'Generate Asset'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-4">
                  <label className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-600">Contextual Narrative</label>
                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5">
                    <textarea value={currentPost.caption} onChange={e => handleEditChange('caption', e.target.value)} className="w-full bg-transparent text-slate-300 font-medium italic leading-relaxed outline-none resize-none" rows={4} />
                    <div className="mt-8 pt-6 border-t border-white/5">
                      <input value={currentPost.hashtags.join(' ')} onChange={e => handleEditChange('hashtags', e.target.value)} className="w-full bg-transparent text-cyan-400 font-black text-[10px] uppercase outline-none" />
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-slate-950/30 p-6 rounded-3xl border border-white/5">
                    <label className="text-[8px] font-black uppercase tracking-widest text-slate-600 block mb-2">Psychology Trigger</label>
                    <input value={currentPost.engagement_hook} onChange={e => handleEditChange('engagement_hook', e.target.value)} className="w-full bg-transparent text-xs font-bold text-white outline-none" />
                  </div>
                  <div className="bg-emerald-500/5 p-6 rounded-3xl border border-emerald-500/10">
                    <label className="text-[8px] font-black uppercase tracking-widest text-emerald-500/60 block mb-2">Primary CTA</label>
                    <input value={currentPost.cta} onChange={e => handleEditChange('cta', e.target.value)} className="w-full bg-transparent text-xs font-black text-emerald-400 uppercase tracking-widest outline-none" />
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
