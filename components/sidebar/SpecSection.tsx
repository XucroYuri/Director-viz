
import React from 'react';
import { ProjectState } from '../../types';

interface Props {
  aspectRatio: ProjectState['aspectRatio'];
  resolution: ProjectState['resolution'];
  onUpdate: (updates: Partial<ProjectState>) => void;
}

export const SpecSection: React.FC<Props> = ({ aspectRatio, resolution, onUpdate }) => (
  <section className="space-y-3">
    <div className="flex items-center justify-between">
      <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">核心输出规格</h3>
      <span className="text-[10px] font-bold text-blue-500/50 bg-blue-500/10 px-1.5 py-0.5 rounded">高清渲染</span>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div className="space-y-1">
        <label className="text-[10px] font-bold text-zinc-600 uppercase ml-1">画幅比例</label>
        <select 
          className="w-full h-8 text-[11px] font-bold px-2 bg-zinc-900/50 border border-white/[0.04] rounded hover:border-zinc-700 cursor-pointer"
          value={aspectRatio}
          onChange={e => onUpdate({ aspectRatio: e.target.value as any })}
        >
          {['16:9', '9:16', '1:1', '4:3', '3:4'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <label className="text-[10px] font-bold text-zinc-600 uppercase ml-1">输出分辨率</label>
        <select 
          className="w-full h-8 text-[11px] font-bold px-2 bg-zinc-900/50 border border-white/[0.04] rounded hover:border-zinc-700 cursor-pointer"
          value={resolution}
          onChange={e => onUpdate({ resolution: e.target.value as any })}
        >
          {['1K', '2K', '4K'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </div>
  </section>
);
