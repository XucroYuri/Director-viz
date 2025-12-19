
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
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#09090b] phase-enter">
      <div className="max-w-4xl w-full flex flex-col gap-12">
        <header className="flex flex-col items-center text-center">
          <div className="px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full mb-6">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Omni-Director v4.5 Pro</span>
          </div>
          <h1 className="text-6xl font-black text-white tracking-tighter mb-4 flex items-center gap-4">
            全覆盖 <span className="text-zinc-800">·</span> <span className="text-blue-600">智能影视预演工作站</span>
          </h1>
          <p className="text-zinc-500 text-[12px] font-medium tracking-[0.2em] uppercase max-w-lg mx-auto leading-relaxed">
            工业级时序剧本拆解与多机位视觉预演系统
          </p>
        </header>
        
        <div className="relative group">
          <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 rounded-[2.5rem] blur-2xl opacity-40 group-hover:opacity-100 transition duration-1000"></div>
          
          <div className="relative bg-[#0e0e11]/60 backdrop-blur-3xl border border-white/[0.04] rounded-[2.5rem] p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-5 px-3">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">剧本原始文本流</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono text-zinc-600 uppercase">编码: UTF-8 / 行数: {scriptInput.split('\n').filter(l => l.trim()).length}</span>
              </div>
            </div>

            <div className="relative">
              <textarea
                className="w-full h-96 bg-black/50 border border-white/[0.05] rounded-2xl p-8 text-zinc-300 focus:border-blue-500/40 outline-none resize-none font-mono text-[14px] leading-relaxed transition-all custom-scrollbar"
                placeholder="在此处粘贴剧本内容 (例如: 场景1：室内 实验室 - 白天...)"
                value={scriptInput}
                onChange={(e) => setScriptInput(e.target.value)}
              />
              {isParsing && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300">
                  <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden relative">
                    <div className="absolute inset-y-0 left-0 bg-blue-500 w-1/3 animate-[scanning_1.2s_infinite_ease-in-out]"></div>
                  </div>
                  <span className="text-[11px] font-bold text-blue-500 uppercase tracking-[0.4em] animate-pulse">正在解析剧本时序结构...</span>
                </div>
              )}
            </div>

            <button
              onClick={onStart}
              disabled={isParsing || !scriptInput.trim()}
              className="w-full mt-8 py-5 rounded-2xl font-black text-[13px] uppercase tracking-[0.6em] transition-all disabled:opacity-10 bg-white text-black hover:bg-blue-600 hover:text-white btn-glow active:scale-[0.99] disabled:cursor-not-allowed"
            >
              初始化预演工作空间
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-12 px-6">
          <div className="flex flex-col gap-2 border-l border-white/5 pl-6">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">逻辑引擎</span>
            <span className="text-[11px] font-bold text-zinc-300 uppercase">Gemini 3 Flash</span>
          </div>
          <div className="flex flex-col gap-2 border-l border-white/5 pl-6">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">视觉核心</span>
            <span className="text-[11px] font-bold text-zinc-300 uppercase">Nano Banana Pro</span>
          </div>
          <div className="flex flex-col gap-2 border-l border-white/5 pl-6">
            <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">会话状态</span>
            <span className="text-[11px] font-black text-emerald-500 uppercase tracking-widest">就绪 (Ready)</span>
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
