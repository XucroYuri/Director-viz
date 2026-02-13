
import React from 'react';
import { POSE_LABELS } from '../../constants';

interface Props {
  index: number;
  aspectRatio: string;
  prompt: string;
  image?: string;
  isRendering: boolean;
  onRedraw: () => void;
  onDownload: () => void;
  onPromptChange: (val: string) => void;
}

export const MatrixSlot: React.FC<Props> = ({ index, aspectRatio, prompt, image, isRendering, onRedraw, onDownload, onPromptChange }) => {
  const isEditing = !image && prompt && !isRendering;

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3 group/slot animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${index * 50}ms` }}>
      <div className={`relative bg-theme-inset border rounded-xl shadow-2xl overflow-hidden transition-all duration-700 cursor-grab active:cursor-grabbing ${isEditing ? 'border-theme-strong' : 'border-theme-subtle group-hover/slot:border-[var(--border-strong)]'}`} style={{ aspectRatio: aspectRatio.replace(':', '/') }}>
        {/* Professional Label Overlay */}
        <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 z-30 flex items-center gap-2">
          <div className={`px-2.5 sm:px-2 py-1 backdrop-blur-xl rounded-md border flex items-center gap-2 ${isEditing ? 'chip-accent' : 'bg-theme-glass border-theme-subtle'}`}>
            <svg className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-theme-muted group-hover/slot:text-[var(--accent)] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" strokeWidth="2.5" strokeLinecap="round"/></svg>
            <span className={`text-[11px] sm:text-[10px] font-black uppercase tracking-[0.08em] sm:tracking-[0.1em] ${isEditing ? 'text-theme-accent' : 'text-theme-secondary'}`}>{POSE_LABELS[index]}</span>
          </div>
        </div>

        {/* Content Area */}
        {image ? (
          <img src={image} className={`w-full h-full object-cover transition-transform duration-1000 pointer-events-none ${isRendering ? 'blur-2xl scale-110 opacity-40' : 'group-hover/slot:scale-105'}`} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center slot-grid-fallback">
            {isEditing ? (
              <div className="flex flex-col items-center animate-pulse">
                <div className="w-12 h-12 chip-accent rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-theme-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2"/></svg>
                </div>
                <span className="text-[10px] sm:text-[10px] font-black text-theme-accent uppercase tracking-[0.18em] sm:tracking-[0.4em]">待微调并渲染</span>
              </div>
            ) : (
              <div className="flex flex-col items-center opacity-35">
                <div className="w-10 h-10 border border-theme-subtle rounded-full flex items-center justify-center mb-3">
                   <svg className="w-5 h-5 text-theme-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" strokeWidth="1.5"/></svg>
                </div>
                <span className="text-[10px] font-bold text-theme-secondary uppercase tracking-[0.15em] sm:tracking-[0.3em]">无输入信号</span>
              </div>
            )}
          </div>
        )}

        {/* Action Overlay */}
        <div className="absolute inset-0 bg-transparent sm:bg-[var(--bg-overlay)] backdrop-blur-0 sm:backdrop-blur-[4px] opacity-100 sm:opacity-0 sm:group-hover/slot:opacity-100 transition-all duration-500 flex items-end sm:items-center justify-end sm:justify-center gap-2 sm:gap-5 p-2 sm:p-0 z-40">
          <button 
            onClick={onRedraw} 
            className="w-11 h-11 sm:w-12 sm:h-12 bg-theme-panel-strong text-theme-secondary border border-theme-subtle rounded-full flex items-center justify-center hover:bg-[var(--accent)] hover:text-[var(--on-accent)] transition-all transform hover:scale-110 shadow-2xl active:scale-90 touch-target"
            title="重新生成该机位"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="3" strokeLinecap="round"/></svg>
          </button>
          {image && (
            <button 
              onClick={onDownload} 
              className="w-11 h-11 sm:w-12 sm:h-12 bg-theme-panel text-theme-secondary border border-theme-subtle rounded-full flex items-center justify-center hover:bg-[var(--bg-panel-soft)] transition-all transform hover:scale-110 shadow-2xl active:scale-90 touch-target"
              title="导出当前帧"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="3" strokeLinecap="round"/></svg>
            </button>
          )}
        </div>

        {/* Professional Rendering Loader */}
        {isRendering && (
          <div className="absolute inset-0 bg-theme-overlay z-50 flex flex-col items-center justify-center">
            <div className="relative mb-5">
              <div className="w-10 h-10 border-[3px] border-theme-subtle border-t-[var(--accent)] rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-ping"></div>
              </div>
            </div>
            <span className="text-[11px] font-bold text-theme-accent uppercase tracking-[0.2em] animate-pulse">正在同步图像流...</span>
          </div>
        )}
      </div>

      {/* Prompt Editor Panel */}
      <div className="relative group/input">
        <div className="absolute -top-2 left-3 px-1.5 bg-theme-canvas text-[11px] sm:text-[10px] font-bold text-theme-faint uppercase tracking-[0.08em] sm:tracking-[0.1em] z-10 group-focus-within/input:text-[var(--accent)] transition-colors">
          {isEditing ? '请微调视觉指令' : '指令元数据'}
        </div>
        <textarea 
          className={`w-full bg-theme-panel-soft border rounded-lg p-3 sm:p-3.5 text-[13px] sm:text-[12px] h-24 sm:h-20 resize-none outline-none transition-all font-mono custom-scrollbar leading-relaxed ${isEditing ? 'border-theme-strong text-theme-secondary' : 'border-theme-subtle text-theme-muted focus:border-[var(--border-strong)] focus:text-[var(--text-secondary)]'}`} 
          value={prompt} 
          onChange={(e) => onPromptChange(e.target.value)} 
          spellCheck={false}
          placeholder="输入视觉描述词..."
        />
        <div className="absolute bottom-2 right-2 opacity-100 sm:opacity-0 sm:group-hover/input:opacity-100 transition-opacity">
           <span className="text-[10px] sm:text-[9px] font-mono text-theme-faint">{prompt.length} 字符</span>
        </div>
      </div>
    </div>
  );
};
