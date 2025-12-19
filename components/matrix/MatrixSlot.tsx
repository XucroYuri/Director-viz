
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
    <div className="flex flex-col gap-3 group/slot animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${index * 50}ms` }}>
      <div className={`relative bg-black border rounded-xl shadow-2xl overflow-hidden transition-all duration-700 cursor-grab active:cursor-grabbing ${isEditing ? 'border-blue-500/30' : 'border-white/[0.06] group-hover/slot:border-blue-500/50'}`} style={{ aspectRatio: aspectRatio.replace(':', '/') }}>
        {/* Professional Label Overlay */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-2">
          <div className={`px-2 py-1 backdrop-blur-xl rounded-md border flex items-center gap-2 ${isEditing ? 'bg-blue-600/20 border-blue-500/40' : 'bg-black/60 border-white/[0.08]'}`}>
            <svg className="w-3 h-3 text-zinc-500 group-hover/slot:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" strokeWidth="2.5" strokeLinecap="round"/></svg>
            <span className={`text-[10px] font-black uppercase tracking-[0.1em] ${isEditing ? 'text-blue-400' : 'text-zinc-400'}`}>{POSE_LABELS[index]}</span>
          </div>
        </div>

        {/* Content Area */}
        {image ? (
          <img src={image} className={`w-full h-full object-cover transition-transform duration-1000 pointer-events-none ${isRendering ? 'blur-2xl scale-110 opacity-40' : 'group-hover/slot:scale-105'}`} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0d0d0f] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]">
            {isEditing ? (
              <div className="flex flex-col items-center animate-pulse">
                <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2"/></svg>
                </div>
                <span className="text-[10px] font-black text-blue-500/60 uppercase tracking-[0.4em]">待微调并渲染</span>
              </div>
            ) : (
              <div className="flex flex-col items-center opacity-10">
                <div className="w-10 h-10 border border-white/5 rounded-full flex items-center justify-center mb-3">
                   <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" strokeWidth="1.5"/></svg>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-[0.3em]">无输入信号</span>
              </div>
            )}
          </div>
        )}

        {/* Action Overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px] opacity-0 group-hover/slot:opacity-100 transition-all duration-500 flex items-center justify-center gap-5 z-40">
          <button 
            onClick={onRedraw} 
            className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all transform hover:scale-110 shadow-2xl active:scale-90"
            title="重新生成该机位"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="3" strokeLinecap="round"/></svg>
          </button>
          {image && (
            <button 
              onClick={onDownload} 
              className="w-12 h-12 bg-zinc-900 text-white border border-white/[0.1] rounded-full flex items-center justify-center hover:bg-zinc-800 transition-all transform hover:scale-110 shadow-2xl active:scale-90"
              title="导出当前帧"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="3" strokeLinecap="round"/></svg>
            </button>
          )}
        </div>

        {/* Professional Rendering Loader */}
        {isRendering && (
          <div className="absolute inset-0 bg-zinc-950/95 z-50 flex flex-col items-center justify-center">
            <div className="relative mb-5">
              <div className="w-10 h-10 border-[3px] border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>
              </div>
            </div>
            <span className="text-[11px] font-bold text-blue-500 uppercase tracking-[0.2em] animate-pulse">正在同步图像流...</span>
          </div>
        )}
      </div>

      {/* Prompt Editor Panel */}
      <div className="relative group/input">
        <div className="absolute -top-2 left-3 px-1.5 bg-[#050505] text-[10px] font-bold text-zinc-700 uppercase tracking-[0.1em] z-10 group-focus-within/input:text-blue-500 transition-colors">
          {isEditing ? '请微调视觉指令' : '指令元数据'}
        </div>
        <textarea 
          className={`w-full bg-black/40 border rounded-lg p-3.5 text-[12px] h-20 resize-none outline-none transition-all font-mono custom-scrollbar leading-relaxed ${isEditing ? 'border-blue-500/30 text-zinc-200' : 'border-white/[0.04] text-zinc-500 focus:border-blue-500/30 focus:text-zinc-200'}`} 
          value={prompt} 
          onChange={(e) => onPromptChange(e.target.value)} 
          spellCheck={false}
          placeholder="输入视觉描述词..."
        />
        <div className="absolute bottom-2 right-2 opacity-0 group-hover/input:opacity-100 transition-opacity">
           <span className="text-[9px] font-mono text-zinc-700">{prompt.length} 字符</span>
        </div>
      </div>
    </div>
  );
};
