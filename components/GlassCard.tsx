import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "" }) => {
  return (
    <div 
      className={`
        bg-slate-950/30
        backdrop-blur-[20px]
        rounded-[2.5rem]
        shadow-[0_20px_60px_-15px_rgba(0,0,0,0.6),inset_0_1px_1px_0_rgba(255,255,255,0.05)]
        border border-white/10
        p-8
        text-slate-200
        transition-all duration-500
        hover:border-white/20
        ${className}
      `}
    >
      {children}
    </div>
  );
};