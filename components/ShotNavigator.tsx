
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
    <div className="w-full bg-theme-panel border-r border-theme-subtle flex flex-col h-full">
      <div className="h-16 sm:h-14 border-b border-theme-subtle flex justify-between items-center px-3 sm:px-5 bg-theme-panel-soft">
        <span className="text-[11px] sm:text-[11px] font-black text-theme-primary tracking-[0.18em] sm:tracking-[0.4em] uppercase opacity-90">时序镜头列表</span>
        <div className="flex items-center gap-1">
          <button 
            onClick={handleExport}
            disabled={shots.length === 0}
            className="w-11 h-11 sm:w-8 sm:h-8 flex items-center justify-center btn-icon touch-target disabled:opacity-30"
            title="导出 JSON 序列"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
          <button 
            onClick={() => confirm("重置将清空当前所有生成数据，是否继续？") && onReset()} 
            className="w-11 h-11 sm:w-8 sm:h-8 flex items-center justify-center btn-icon touch-target hover:text-[var(--danger)]"
            title="重置项目"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 sm:p-2.5 space-y-1.5 sm:space-y-1 custom-scrollbar">
        {shots.map(shot => {
          const isActive = activeShotId === shot.id;
          return (
            <button
              key={shot.id}
              onClick={() => onSelect(shot.id)}
              className={`w-full text-left p-3.5 sm:p-3 rounded-lg transition-all group relative border ${
                isActive 
                  ? 'bg-accent-soft border-theme-strong shadow-[var(--shadow-soft)]' 
                  : 'bg-transparent border-transparent hover:bg-[var(--bg-panel-soft)]'
              }`}
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className={`text-[11px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-widest ${isActive ? 'text-theme-accent' : 'text-theme-faint'}`}>镜头 {shot.id}</span>
                {shot.status === 'completed' && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--success)] shadow-[0_0_12px_rgba(34,197,94,0.6)]"></div>
                )}
                {shot.status === 'generating' && (
                  <div className="flex gap-0.5">
                    <div className="w-1 h-1 bg-[var(--accent)] animate-bounce"></div>
                    <div className="w-1 h-1 bg-[var(--accent)] animate-bounce delay-75"></div>
                    <div className="w-1 h-1 bg-[var(--accent)] animate-bounce delay-150"></div>
                  </div>
                )}
              </div>
              <p className={`text-[12px] sm:text-[11px] line-clamp-2 font-medium leading-relaxed transition-colors ${isActive ? 'text-theme-primary' : 'text-theme-muted group-hover:text-[var(--text-secondary)]'}`}>
                {shot.originalText}
              </p>
              {isActive && (
                <div className="absolute left-0 inset-y-2 w-[3px] bg-[var(--accent)] rounded-r-full" />
              )}
            </button>
          );
        })}
        {shots.length === 0 && (
          <div className="h-32 flex items-center justify-center text-[11px] sm:text-[10px] text-theme-faint uppercase tracking-[0.18em] sm:tracking-widest text-center px-6 leading-relaxed">
            暂无镜头序列<br/>等待剧本解析...
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 border-t border-theme-subtle bg-theme-panel-soft">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] sm:text-[10px] font-bold text-theme-faint uppercase tracking-widest">工作站核心</span>
          <span className="text-[10px] sm:text-[9px] font-bold text-theme-success uppercase tracking-widest chip-success px-1.5 py-0.5 rounded">运行正常</span>
        </div>
        <div className="w-full h-[3px] bg-theme-inset rounded-full overflow-hidden">
          <div className="h-full bg-[var(--success)] w-full opacity-70"></div>
        </div>
      </div>
    </div>
  );
};
