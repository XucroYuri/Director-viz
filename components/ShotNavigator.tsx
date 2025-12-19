
import React from 'react';
import { Shot } from '../types';

interface Props {
  projectId: string;
  shots: Shot[];
  activeShotId: string | null;
  onSelect: (id: string) => void;
  onReset: () => void;
}

export const ShotNavigator: React.FC<Props> = ({ projectId, shots, activeShotId, onSelect, onReset }) => {
  const handleExport = () => {
    if (shots.length === 0) return;
    const data = {
      projectId,
      exportDate: new Date().toISOString(),
      shots
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OmniDirector_Sequence_${projectId}_${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-72 bg-[#09090b] border-r border-white/[0.04] flex flex-col h-full">
      <div className="h-14 border-b border-white/[0.04] flex justify-between items-center px-5 bg-zinc-900/20">
        <span className="text-[11px] font-black text-white tracking-[0.4em] uppercase opacity-90">时序镜头列表</span>
        <div className="flex items-center gap-1">
          <button 
            onClick={handleExport}
            disabled={shots.length === 0}
            className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-blue-400 transition-all hover:bg-white/5 rounded-md disabled:opacity-20"
            title="导出 JSON 序列"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
          <button 
            onClick={() => confirm("重置将清空当前所有生成数据，是否继续？") && onReset()} 
            className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-red-400 transition-all hover:bg-white/5 rounded-md"
            title="重置项目"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1 custom-scrollbar">
        {shots.map(shot => {
          const isActive = activeShotId === shot.id;
          return (
            <button
              key={shot.id}
              onClick={() => onSelect(shot.id)}
              className={`w-full text-left p-3 rounded-lg transition-all group relative border ${
                isActive 
                  ? 'bg-blue-600/10 border-blue-500/20 shadow-lg shadow-blue-900/5' 
                  : 'bg-transparent border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-blue-500' : 'text-zinc-600'}`}>镜头 {shot.id}</span>
                {shot.status === 'completed' && (
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                )}
                {shot.status === 'generating' && (
                  <div className="flex gap-0.5">
                    <div className="w-1 h-1 bg-blue-500 animate-bounce"></div>
                    <div className="w-1 h-1 bg-blue-500 animate-bounce delay-75"></div>
                    <div className="w-1 h-1 bg-blue-500 animate-bounce delay-150"></div>
                  </div>
                )}
              </div>
              <p className={`text-[11px] line-clamp-2 font-medium leading-relaxed transition-colors ${isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                {shot.originalText}
              </p>
              {isActive && (
                <div className="absolute left-0 inset-y-2 w-[3px] bg-blue-500 rounded-r-full" />
              )}
            </button>
          );
        })}
        {shots.length === 0 && (
          <div className="h-32 flex items-center justify-center text-[10px] text-zinc-700 uppercase tracking-widest text-center px-6 leading-relaxed">
            暂无镜头序列<br/>等待剧本解析...
          </div>
        )}
      </div>

      <div className="p-5 border-t border-white/[0.04] bg-black/40">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">工作站核心</span>
          <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-1.5 py-0.5 rounded">运行正常</span>
        </div>
        <div className="w-full h-[3px] bg-zinc-900 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 w-full opacity-40"></div>
        </div>
      </div>
    </div>
  );
};
