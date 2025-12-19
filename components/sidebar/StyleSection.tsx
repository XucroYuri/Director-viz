
import React from 'react';
import { DEFAULT_STYLE } from '../../constants';

interface Props {
  artStyle: string;
  onUpdate: (val: string) => void;
}

export const StyleSection: React.FC<Props> = ({ artStyle, onUpdate }) => (
  <section className="space-y-4">
    <div className="flex items-center justify-between">
      <h3 className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.1em] flex items-center gap-2">
        全局美术风格 (Prompt)
      </h3>
      <button 
        onClick={() => onUpdate(DEFAULT_STYLE)}
        className="text-[10px] font-bold text-blue-500/60 hover:text-blue-500 uppercase tracking-widest transition-colors"
      >
        恢复默认
      </button>
    </div>
    <div className="relative group">
      <textarea 
        className="w-full bg-black/40 border border-white/5 rounded-xl p-4 text-[13px] h-32 outline-none text-zinc-400 font-medium leading-relaxed focus:border-blue-500/30 transition-all custom-scrollbar resize-none"
        value={artStyle}
        onChange={(e) => onUpdate(e.target.value)}
        placeholder="定义项目的视觉基调词..."
      />
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
         <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20"></div>
         <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20"></div>
         <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20"></div>
      </div>
    </div>
  </section>
);
