
import React from 'react';
import { ProjectState } from '../../types';

interface Props {
  aspectRatio: ProjectState['aspectRatio'];
  resolution: ProjectState['resolution'];
  onUpdate: (updates: Partial<ProjectState>) => void;
}

export const SpecSection: React.FC<Props> = ({ aspectRatio, resolution, onUpdate }) => (
  <section className="space-y-4">
    <div className="flex items-center justify-between">
      <h3 className="text-[12px] sm:text-[11px] font-bold text-theme-muted uppercase tracking-widest">核心输出规格</h3>
      <span className="text-[10px] font-bold chip-accent px-2 py-0.5 rounded">高清渲染</span>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
      <div className="space-y-1">
        <label className="text-[11px] sm:text-[10px] font-bold text-theme-faint uppercase ml-1">画幅比例</label>
        <select 
          className="w-full h-11 sm:h-9 text-[12px] sm:text-[11px] font-bold px-3 sm:px-2 border border-theme-subtle rounded cursor-pointer bg-theme-panel-soft text-theme-secondary hover:border-[var(--border-strong)] touch-target"
          value={aspectRatio}
          onChange={e => onUpdate({ aspectRatio: e.target.value as any })}
        >
          {['16:9', '9:16', '1:1', '4:3', '3:4'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <label className="text-[11px] sm:text-[10px] font-bold text-theme-faint uppercase ml-1">输出分辨率</label>
        <select 
          className="w-full h-11 sm:h-9 text-[12px] sm:text-[11px] font-bold px-3 sm:px-2 border border-theme-subtle rounded cursor-pointer bg-theme-panel-soft text-theme-secondary hover:border-[var(--border-strong)] touch-target"
          value={resolution}
          onChange={e => onUpdate({ resolution: e.target.value as any })}
        >
          {['1K', '2K', '4K'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </div>
  </section>
);
