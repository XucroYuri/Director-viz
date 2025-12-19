
import React from 'react';
import { Shot } from '../../types';

interface Props {
  shot: Shot;
  isBusy: boolean;
  onRefresh: () => void;
  onExecute: () => void;
  onDownload: () => void;
  toggleNav?: () => void;
  toggleSidebar?: () => void;
}

export const MatrixConsole: React.FC<Props> = ({ 
  shot, isBusy, onRefresh, onExecute, onDownload, toggleNav, toggleSidebar 
}) => {
  return (
    <header className="h-14 shrink-0 border-b border-white/[0.04] bg-[#09090b]/95 backdrop-blur-2xl px-5 flex items-center justify-between sticky top-0 z-[60]">
      <div className="flex items-center gap-6">
        <button onClick={toggleNav} className="lg:hidden w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-white transition-colors bg-white/5 rounded-md">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>

        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest leading-none mb-1">Station ID</span>
            <span className="text-[12px] font-black text-white tracking-wider">OMNI-V4-BETA</span>
          </div>
          <div className="w-px h-6 bg-white/5 mx-1 hidden sm:block"></div>
          <div className="hidden sm:flex items-center gap-3">
            <div className="px-2 py-0.5 bg-zinc-900 border border-white/5 rounded">
              <span className="text-[11px] font-black text-blue-500 italic">镜头_{shot.id}</span>
            </div>
            <span className="text-[11px] font-bold text-zinc-500 truncate max-w-[200px] uppercase tracking-tight">{shot.contextTag}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {shot.matrixPrompts && (
          <button 
            onClick={onRefresh} 
            disabled={isBusy}
            className="hidden md:flex items-center gap-2 h-8 px-3 text-[10px] font-bold text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round"/></svg>
            重新构思机位
          </button>
        )}

        <div className="hidden md:flex items-center gap-3 px-4 h-8 border border-white/[0.04] rounded-lg bg-black/40 mr-1">
          <div className={`w-1.5 h-1.5 rounded-full ${shot.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : shot.status === 'generating' ? 'bg-blue-500 animate-pulse' : 'bg-zinc-800'}`} />
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.1em]">
            {shot.status === 'completed' ? '母片就绪' : shot.status === 'generating' ? '正在渲染矩阵' : shot.matrixPrompts ? '等待微调确认' : '等待机位分析'}
          </span>
        </div>

        <div className="flex items-center bg-zinc-900/50 p-1 rounded-lg border border-white/5">
           <button 
            onClick={onExecute} 
            disabled={isBusy || !shot.matrixPrompts} 
            className="h-7 px-4 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase rounded-md shadow-lg shadow-blue-900/20 flex items-center gap-2 disabled:opacity-20 transition-all active:scale-95 disabled:cursor-not-allowed"
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            执行全矩阵渲染
          </button>
          
          <div className="w-px h-4 bg-white/5 mx-1"></div>

          <button 
            onClick={onDownload} 
            disabled={!shot.masterGridImage}
            className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-white disabled:opacity-10 transition-colors"
            title="下载 3x3 矩阵大图"
          >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          </button>
        </div>

        <button onClick={toggleSidebar} className="lg:hidden w-8 h-8 flex items-center justify-center text-zinc-500 hover:bg-white/5 rounded-md transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
        </button>
      </div>
    </header>
  );
};
