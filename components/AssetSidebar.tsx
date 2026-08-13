
import React from 'react';
import { ProjectState } from '../types';
import { SpecSection } from './sidebar/SpecSection';
import { StyleSection } from './sidebar/StyleSection';
import { AssetBankSection } from './sidebar/AssetBankSection';
import { imageStorePut, imageStoreDelete, imgKey } from '../hooks/useImageStore';

interface Props {
  state: ProjectState;
  onUpdate: (updates: Partial<ProjectState>) => void;
}

export const AssetSidebar: React.FC<Props> = ({ state, onUpdate }) => {
  const handleUpload = (type: string, id: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      if (!dataUrl) return;
      // 图像写入 IndexedDB（不占 localStorage 配额）
      imageStorePut(imgKey.asset(id), dataUrl).catch((e) =>
        console.warn("[AssetSidebar] 参考图持久化失败:", e)
      );
      const list = (state as any)[type] as any[];
      onUpdate({ [type]: list.map(i => i.id === id ? { ...i, refImage: dataUrl } : i) });
    };
    reader.readAsDataURL(file);
  };

  const addItem = (type: string, name: string, description: string) => {
    const newItem = { id: Math.random().toString(36).substr(2, 9), name, description };
    onUpdate({ [type]: [...(state as any)[type], newItem] });
  };

  const removeItem = (type: string, id: string) => {
    // 同步清除 IndexedDB 中的参考图，避免残留孤儿数据
    imageStoreDelete(imgKey.asset(id)).catch(() => {});
    onUpdate({ [type]: (state as any)[type].filter((i: any) => i.id !== id) });
  };

  return (
    <aside className="w-full bg-theme-panel border-l border-theme-subtle p-4 sm:p-6 overflow-y-auto flex flex-col gap-8 sm:gap-10 custom-scrollbar h-full">
      <div className="flex items-center justify-between gap-2 mb-1 sm:mb-2">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[var(--shadow-glow)] animate-pulse"></div>
          <h2 className="text-[13px] sm:text-[12px] font-black text-theme-primary uppercase tracking-[0.15em] sm:tracking-[0.2em]">全局预设参数</h2>
        </div>
        <div className="text-[10px] font-mono text-theme-faint hidden sm:block">实时同步中</div>
      </div>

      <SpecSection aspectRatio={state.aspectRatio} resolution={state.resolution} onUpdate={onUpdate} />
      
      <div className="h-px border-t border-theme-subtle w-full"></div>

      <StyleSection artStyle={state.artStyle} onUpdate={val => onUpdate({ artStyle: val })} />

      <div className="space-y-8 sm:space-y-10">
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
      
      <div className="mt-auto pt-8 sm:pt-10 border-t border-theme-subtle opacity-70 hover:opacity-100 transition-opacity">
        <div className="flex flex-col items-center gap-2">
           <div className="text-[10px] font-black text-theme-muted uppercase tracking-[0.3em] sm:tracking-[0.4em]">STATION-OS V4.5</div>
           <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
              <span className="text-[10px] sm:text-[9px] text-theme-faint uppercase font-bold tracking-widest italic">稳定构建版本</span>
              <span className="text-[10px] sm:text-[9px] text-theme-faint uppercase font-bold tracking-widest italic">服务在线: 100%</span>
           </div>
        </div>
      </div>
    </aside>
  );
};
