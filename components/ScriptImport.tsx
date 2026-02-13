
import React from 'react';

interface Props {
  scriptInput: string;
  setScriptInput: (v: string) => void;
  isParsing: boolean;
  onStart: () => void;
}

export const ScriptImport: React.FC<Props> = ({ 
  scriptInput, setScriptInput, isParsing, onStart 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] p-4 sm:p-6 pb-6 sm:pb-8 bg-theme-canvas phase-enter">
      <div className="max-w-4xl w-full flex flex-col gap-8 sm:gap-12">
        <header className="flex flex-col items-center text-center">
          <div className="px-3 sm:px-4 py-1.5 chip-accent rounded-full mb-4 sm:mb-6">
            <span className="text-[10px] sm:text-[11px] font-black text-theme-accent uppercase tracking-[0.26em] sm:tracking-[0.4em]">Omni-Director v4.5 Pro</span>
          </div>
          <h1 className="text-[clamp(1.75rem,8vw,3.75rem)] font-black text-theme-primary tracking-tighter leading-[1.08] mb-3 sm:mb-4 flex items-center justify-center flex-wrap gap-x-2 sm:gap-4 gap-y-1">
            <span className="whitespace-nowrap">全覆盖</span> <span className="hidden sm:inline text-theme-faint">·</span> <span className="text-theme-accent">智能影视预演工作站</span>
          </h1>
          <p className="text-theme-muted text-[11px] sm:text-[12px] font-medium tracking-[0.12em] sm:tracking-[0.2em] uppercase max-w-2xl mx-auto leading-relaxed">
            工业级时序剧本拆解与多机位视觉预演系统
          </p>
        </header>
        
        <div className="relative group">
          <div className="absolute -inset-1 sm:-inset-1.5 bg-gradient-to-r from-[var(--accent-soft)] to-transparent rounded-[1.75rem] sm:rounded-[2.5rem] blur-2xl opacity-60 group-hover:opacity-100 transition duration-1000"></div>
          
          <div className="relative surface-panel-strong backdrop-blur-3xl rounded-[1.75rem] sm:rounded-[2.5rem] p-4 sm:p-8 lg:p-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-5 px-1 sm:px-3 gap-2 sm:gap-0">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full animate-pulse bg-[var(--accent)] shadow-[var(--shadow-glow)]"></div>
                <span className="text-[11px] sm:text-[12px] font-bold text-theme-secondary uppercase tracking-widest">剧本原始文本流</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono text-theme-faint uppercase">编码: UTF-8 / 行数: {scriptInput.split('\n').filter(l => l.trim()).length}</span>
              </div>
            </div>

            <div className="relative">
              <textarea
                className="w-full h-[20rem] sm:h-96 bg-theme-inset border border-theme-subtle rounded-xl sm:rounded-2xl p-4 sm:p-8 text-theme-secondary focus:border-[var(--border-strong)] outline-none resize-none font-mono text-[13px] sm:text-[14px] leading-relaxed transition-all custom-scrollbar"
                placeholder="在此处粘贴剧本内容 (例如: 场景1：室内 实验室 - 白天...)"
                value={scriptInput}
                onChange={(e) => setScriptInput(e.target.value)}
              />
              {isParsing && (
                <div className="absolute inset-0 bg-theme-overlay backdrop-blur-md rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300">
                  <div className="w-40 sm:w-48 h-[2px] bg-theme-panel rounded-full overflow-hidden relative">
                    <div className="absolute inset-y-0 left-0 bg-[var(--accent)] w-1/3 animate-[scanning_1.2s_infinite_ease-in-out]"></div>
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-theme-accent uppercase tracking-[0.22em] sm:tracking-[0.4em] animate-pulse">正在解析剧本时序结构...</span>
                </div>
              )}
            </div>

            <button
              onClick={onStart}
              disabled={isParsing || !scriptInput.trim()}
              className="w-full mt-6 sm:mt-8 py-3.5 sm:py-5 rounded-2xl font-black text-[12px] sm:text-[13px] uppercase tracking-[0.24em] sm:tracking-[0.6em] transition-all btn-primary btn-glow active:scale-[0.99] touch-target"
            >
              初始化预演工作空间
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-12 px-1 sm:px-6">
          <div className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-theme-subtle pt-4 sm:pt-0 pl-0 sm:pl-6">
            <span className="text-[10px] sm:text-[11px] font-bold text-theme-faint uppercase tracking-widest">逻辑引擎</span>
            <span className="text-[11px] sm:text-[12px] font-bold text-theme-secondary uppercase">Gemini 3 Flash</span>
          </div>
          <div className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-theme-subtle pt-4 sm:pt-0 pl-0 sm:pl-6">
            <span className="text-[10px] sm:text-[11px] font-bold text-theme-faint uppercase tracking-widest">视觉核心</span>
            <span className="text-[11px] sm:text-[12px] font-bold text-theme-secondary uppercase">Nano Banana Pro</span>
          </div>
          <div className="flex flex-col gap-2 border-t sm:border-t-0 sm:border-l border-theme-subtle pt-4 sm:pt-0 pl-0 sm:pl-6">
            <span className="text-[10px] sm:text-[11px] font-bold text-theme-faint uppercase tracking-widest">会话状态</span>
            <span className="text-[11px] sm:text-[12px] font-black text-theme-success uppercase tracking-widest">就绪 (Ready)</span>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scanning {
          0% { left: -100%; width: 30%; }
          50% { width: 50%; }
          100% { left: 150%; width: 30%; }
        }
      `}</style>
    </div>
  );
};
