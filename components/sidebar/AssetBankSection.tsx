
import React, { useState } from 'react';

interface Props {
  title: string;
  type: string;
  items: any[];
  onRemove: (id: string) => void;
  onAdd: (name: string, desc: string) => void;
  onUpload: (id: string, file: File) => void;
}

export const AssetBankSection: React.FC<Props> = ({ title, type, items, onRemove, onAdd, onUpload }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">{title}</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)} 
          className="w-6 h-6 flex items-center justify-center bg-zinc-900 border border-white/[0.04] rounded hover:bg-zinc-800 transition-colors"
          title="添加资产"
        >
          <svg className={`w-3 h-3 transition-transform ${isAdding ? 'rotate-45' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round"/></svg>
        </button>
      </div>

      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="relative bg-zinc-900 border border-white/[0.02] rounded-lg p-2 group overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 bg-zinc-800 rounded-md overflow-hidden border border-white/[0.05]" title="点击上传/更换参考图">
                {item.refImage ? (
                  <img src={item.refImage} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center opacity-10">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                  </div>
                )}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => e.target.files?.[0] && onUpload(item.id, e.target.files[0])} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-zinc-300 truncate">{item.name}</span>
                  <button onClick={() => onRemove(item.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-500 transition-all">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="3" strokeLinecap="round"/></svg>
                  </button>
                </div>
                <p className="text-[10px] text-zinc-500 truncate leading-none mt-1">{item.description || '无描述信息'}</p>
              </div>
            </div>
          </div>
        ))}

        {isAdding && (
          <div className="p-3 bg-zinc-900/50 border border-zinc-800 border-dashed rounded-lg space-y-2 animate-in slide-in-from-top-2 duration-200">
            <input 
              placeholder="资产名称" 
              className="w-full h-7 text-[11px] font-bold px-2" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
            <input 
              placeholder="视觉特征描述..." 
              className="w-full h-7 text-[11px] px-2" 
              value={desc} 
              onChange={e => setDesc(e.target.value)} 
            />
            <button 
              onClick={() => { if(name) { onAdd(name, desc); setName(''); setDesc(''); setIsAdding(false); } }} 
              className="w-full h-7 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded uppercase transition-colors"
            >
              确认添加
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
