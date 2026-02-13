
import React from 'react';
import { Shot } from '../../types';
import { ThemeMode } from '../../hooks/useTheme';

interface Props {
  shot: Shot;
  isBusy: boolean;
  onRefresh: () => void;
  onExecute: () => void;
  onDownload: () => void;
  toggleNav?: () => void;
  toggleSidebar?: () => void;
  themeMode: ThemeMode;
  onCycleTheme: () => void;
}

export const MatrixConsole: React.FC<Props> = ({ 
  shot, isBusy, onRefresh, onExecute, onDownload, toggleNav, toggleSidebar, themeMode, onCycleTheme
}) => {
  const themeTitle = themeMode === 'system' ? '主题模式: 跟随系统' : themeMode === 'light' ? '主题模式: 浅色' : '主题模式: 深色';

  return (
    <header className="h-16 sm:h-14 shrink-0 border-b border-theme-subtle bg-theme-glass backdrop-blur-2xl px-3 sm:px-5 flex items-center justify-between sticky top-0 z-[60]">
      <div className="flex items-center gap-3 sm:gap-6 min-w-0">
        <button onClick={toggleNav} className="lg:hidden w-11 h-11 sm:w-8 sm:h-8 flex items-center justify-center btn-icon rounded-md touch-target">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>

        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="flex flex-col">
            <span className="text-[9px] sm:text-[8px] font-black text-theme-faint uppercase tracking-[0.12em] sm:tracking-widest leading-none mb-1">Station ID</span>
            <span className="text-[13px] sm:text-[12px] font-black text-theme-primary tracking-[0.08em] sm:tracking-wider">OMNI-V4-BETA</span>
          </div>
          <div className="w-px h-6 border-l border-theme-subtle mx-1 hidden sm:block"></div>
          <div className="hidden sm:flex items-center gap-3">
            <div className="px-2 py-0.5 chip rounded">
              <span className="text-[11px] font-black text-theme-accent italic">镜头_{shot.id}</span>
            </div>
            <span className="text-[11px] font-bold text-theme-muted truncate max-w-[200px] uppercase tracking-tight">{shot.contextTag}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {shot.matrixPrompts && (
          <button 
            onClick={onRefresh} 
            disabled={isBusy}
            className="hidden md:flex items-center gap-2 h-9 px-3 text-[10px] font-bold btn-secondary rounded-lg touch-target"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round"/></svg>
            重新构思机位
          </button>
        )}

        <div className="hidden md:flex items-center gap-3 px-4 h-9 border border-theme-subtle rounded-lg bg-theme-panel-soft mr-1">
          <div className={`w-1.5 h-1.5 rounded-full ${shot.status === 'completed' ? 'bg-[var(--success)] shadow-[0_0_8px_rgba(34,197,94,0.6)]' : shot.status === 'generating' ? 'bg-[var(--accent)] animate-pulse' : 'bg-theme-inset'}`} />
          <span className="text-[10px] font-bold text-theme-muted uppercase tracking-[0.1em]">
            {shot.status === 'completed' ? '母片就绪' : shot.status === 'generating' ? '正在渲染矩阵' : shot.matrixPrompts ? '等待微调确认' : '等待机位分析'}
          </span>
        </div>

        <div className="flex items-center bg-theme-panel-soft p-1 rounded-lg border border-theme-subtle">
           <button 
            onClick={onExecute} 
            disabled={isBusy || !shot.matrixPrompts} 
            className="h-11 md:h-7 px-3 sm:px-4 btn-primary text-[10px] sm:text-[11px] font-black uppercase rounded-md flex items-center gap-2 active:scale-95 touch-target"
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <span className="sm:hidden">全矩阵渲染</span>
            <span className="hidden sm:inline">执行全矩阵渲染</span>
          </button>
          
          <div className="w-px h-5 border-l border-theme-subtle mx-1"></div>

          <button 
            onClick={onDownload} 
            disabled={!shot.masterGridImage}
            className="w-11 h-11 md:w-7 md:h-7 flex items-center justify-center btn-icon touch-target"
            title="下载 3x3 矩阵大图"
          >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          </button>
        </div>

        <button
          onClick={onCycleTheme}
          className="lg:hidden w-11 h-11 sm:w-8 sm:h-8 flex items-center justify-center btn-icon rounded-md touch-target"
          title={themeTitle}
          aria-label={themeTitle}
        >
          {themeMode === 'system' && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 3A6.75 6.75 0 1016.5 9.75h4.5A9 9 0 117.5 2.25m4 9h9m-4-4l4 4-4 4" /></svg>
          )}
          {themeMode === 'light' && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v2.5m0 13V21m9-9h-2.5M5.5 12H3m14.364 6.364l-1.768-1.768M8.404 8.404L6.636 6.636m10.728 0l-1.768 1.768M8.404 15.596l-1.768 1.768M12 16a4 4 0 100-8 4 4 0 000 8z" /></svg>
          )}
          {themeMode === 'dark' && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 118.646 3.646a7 7 0 1011.708 11.708z" /></svg>
          )}
        </button>

        <button onClick={toggleSidebar} className="lg:hidden w-11 h-11 sm:w-8 sm:h-8 flex items-center justify-center btn-icon rounded-md touch-target">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
        </button>
      </div>
    </header>
  );
};
