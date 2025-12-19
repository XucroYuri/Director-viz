
import React from 'react';
import { ProjectState } from '../types';
import { SpecSection } from './sidebar/SpecSection';
import { StyleSection } from './sidebar/StyleSection';
import { AssetBankSection } from './sidebar/AssetBankSection';

interface Props {
  state: ProjectState;
  onUpdate: (updates: Partial<ProjectState>) => void;
}

export const AssetSidebar: React.FC<Props> = ({ state, onUpdate }) => {
  const handleUpload = (type: string, id: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const list = (state as any)[type] as any[];
      onUpdate({ [type]: list.map(i => i.id === id ? { ...i, refImage: reader.result } : i) });
    };
    reader.readAsDataURL(file);
  };

  const addItem = (type: string, name: string, description: string) => {
    const newItem = { id: Math.random().toString(36).substr(2, 9), name, description };
    onUpdate({ [type]: [...(state as any)[type], newItem] });
  };

  const removeItem = (type: string, id: string) => {
    onUpdate({ [type]: (state as any)[type].filter((i: any) => i.id !== id) });
  };

  return (
    <aside className="w-80 bg-[#09090b] border-l border-white/[0.04] p-6 overflow-y-auto flex flex-col gap-10 custom-scrollbar h-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)] animate-pulse"></div>
          <h2 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">全局预设参数</h2>
        </div>
        <div className="text-[10px] font-mono text-zinc-700">实时同步中</div>
      </div>

      <SpecSection aspectRatio={state.aspectRatio} resolution={state.resolution} onUpdate={onUpdate} />
      
      <div className="h-px bg-white/5 w-full"></div>

      <StyleSection artStyle={state.artStyle} onUpdate={val => onUpdate({ artStyle: val })} />

      <div className="space-y-10">
        <AssetBankSection 
          title="角色参考库 (Actors)" type="characters" items={state.characters}
          onRemove={id => removeItem('characters', id)}
          onAdd={(n, d) => addItem('characters', n, d)}
          onUpload={(id, f) => handleUpload('characters', id, f)}
        />

        <AssetBankSection 
          title="场景参考库 (Environments)" type="scenes" items={state.scenes}
          onRemove={id => removeItem('scenes', id)}
          onAdd={(n, d) => addItem('scenes', n, d)}
          onUpload={(id, f) => handleUpload('scenes', id, f)}
        />

        <AssetBankSection 
          title="道具/关键物品 (Props)" type="props" items={state.props}
          onRemove={id => removeItem('props', id)}
          onAdd={(n, d) => addItem('props', n, d)}
          onUpload={(id, f) => handleUpload('props', id, f)}
        />
      </div>
      
      <div className="mt-auto pt-10 border-t border-white/5 opacity-40 hover:opacity-100 transition-opacity">
        <div className="flex flex-col items-center gap-2">
           <div className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]">STATION-OS V4.5</div>
           <div className="flex gap-4">
              <span className="text-[9px] text-zinc-700 uppercase font-bold tracking-widest italic">稳定构建版本</span>
              <span className="text-[9px] text-zinc-700 uppercase font-bold tracking-widest italic">服务在线: 100%</span>
           </div>
        </div>
      </div>
    </aside>
  );
};
