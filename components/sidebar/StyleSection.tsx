
import React from 'react';
import { DEFAULT_STYLE } from '../../constants';

interface Props {
  artStyle: string;
  onUpdate: (val: string) => void;
}

export const StyleSection: React.FC<Props> = ({ artStyle, onUpdate }) => (
  <section className="space-y-4 sm:space-y-4">
    <div className="flex items-center justify-between">
      <h3 className="text-[12px] sm:text-[11px] font-black text-theme-muted uppercase tracking-[0.08em] sm:tracking-[0.1em] flex items-center gap-2">
        全局美术风格 (Prompt)
      </h3>
      <button 
        onClick={() => onUpdate(DEFAULT_STYLE)}
        className="text-[11px] sm:text-[10px] font-bold text-theme-accent hover:opacity-80 uppercase tracking-[0.1em] sm:tracking-widest transition-opacity"
      >
        恢复默认
      </button>
    </div>
    <div className="relative group">
      <textarea 
        className="w-full bg-theme-inset border border-theme-subtle rounded-xl p-3.5 sm:p-4 text-[14px] sm:text-[13px] h-36 sm:h-32 outline-none text-theme-secondary font-medium leading-relaxed focus:border-[var(--border-strong)] transition-all custom-scrollbar resize-none"
        value={artStyle}
        onChange={(e) => onUpdate(e.target.value)}
        placeholder="定义项目的视觉基调词..."
      />
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
         <div className="w-1.5 h-1.5 rounded-full bg-accent-soft"></div>
         <div className="w-1.5 h-1.5 rounded-full bg-accent-soft"></div>
         <div className="w-1.5 h-1.5 rounded-full bg-accent-soft"></div>
      </div>
    </div>
  </section>
);
