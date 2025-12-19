
import React, { useState, Suspense, lazy } from 'react';
import { AppPhase } from './types';
import { parseScript } from './services/geminiService';
import { usePersistence } from './hooks/usePersistence';
import { useQueue } from './hooks/useQueue';
import { ScriptImport } from './components/ScriptImport';
import { ShotNavigator } from './components/ShotNavigator';
import { AssetSidebar } from './components/AssetSidebar';
import { ResponsiveShell } from './components/layout/ResponsiveShell';

// 懒加载重型渲染组件
const ShotMatrix = lazy(() => import('./components/ShotMatrix').then(m => ({ default: m.ShotMatrix })));

const App: React.FC = () => {
  const p = usePersistence();
  const { runningCount, pendingCount } = useQueue(5);
  const [isParsing, setIsParsing] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleStart = async () => {
    if (!p.scriptInput.trim()) return;

    // MANDATORY: Check for API Key selection when using Gemini 3 Pro Image (used for 2K/4K)
    if (p.projectMeta.resolution === '4K' || p.projectMeta.resolution === '2K') {
      try {
        const aistudio = (window as any).aistudio;
        if (aistudio) {
          const hasKey = await aistudio.hasSelectedApiKey();
          if (!hasKey) {
            await aistudio.openSelectKey();
          }
        }
      } catch (e) {
        console.error("API key selection check failed:", e);
      }
    }

    setIsParsing(true);
    try {
      const data = await parseScript(p.scriptInput);
      p.setProjectMeta(prev => ({ ...prev, globalContext: data.context }));
      const newShots = (data.shots || []).map((s: any, i: number) => ({ ...s, id: (i+1).toString(), status: 'pending' }));
      p.setShots(newShots);
      p.setPhase(AppPhase.WORKSPACE);
      if (newShots.length > 0) p.setActiveShotId('1');
    } catch (e: any) {
      console.error("[App] 剧本解析失败:", e);
      alert("剧本解析失败，请检查网络连接或内容格式。");
    } finally { 
      setIsParsing(false); 
    }
  };

  // 阶段 1: 剧本导入视图
  if (p.phase === AppPhase.SCRIPT_IMPORT) {
    return (
      <ScriptImport 
        scriptInput={p.scriptInput} 
        setScriptInput={p.setScriptInput} 
        isParsing={isParsing} 
        onStart={handleStart} 
      />
    );
  }

  // 阶段 2: 工作站视图 (SPA 布局)
  const activeShot = p.shots.find(s => s.id === p.activeShotId);

  const leftSlot = (
    <ShotNavigator 
      projectId={p.projectMeta.id} 
      shots={p.shots} 
      activeShotId={p.activeShotId} 
      onSelect={(id) => { p.setActiveShotId(id); setIsNavOpen(false); }} 
      onReset={() => p.setPhase(AppPhase.SCRIPT_IMPORT)} 
    />
  );

  const rightSlot = (
    <AssetSidebar 
      state={{ ...p.projectMeta, ...p.assetBank, shots: p.shots }} 
      onUpdate={up => {
        if ('artStyle' in up || 'characters' in up || 'scenes' in up || 'props' in up) p.setAssetBank(prev => ({ ...prev, ...up }));
        else p.setProjectMeta(prev => ({ ...prev, ...up }));
      }} 
    />
  );

  return (
    <ResponsiveShell 
      leftSlot={leftSlot} 
      rightSlot={rightSlot} 
      isNavOpen={isNavOpen} 
      isSidebarOpen={isSidebarOpen}
    >
      <Suspense fallback={<div className="h-full flex items-center justify-center animate-pulse"><div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>}>
        {activeShot ? (
          <ShotMatrix 
            shot={activeShot} 
            project={{ ...p.projectMeta, ...p.assetBank, shots: p.shots }} 
            onUpdate={s => p.setShots(prev => prev.map(old => old.id === s.id ? s : old))}
            toggleNav={() => setIsNavOpen(!isNavOpen)}
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />
        ) : (
          <div className="h-full flex items-center justify-center opacity-20 uppercase font-black text-[12px] tracking-[0.5em] text-white">
            请从左侧列表选择一个镜头开始预演
          </div>
        )}
      </Suspense>

      {/* 全局渲染队列指示器 */}
      {(runningCount > 0 || pendingCount > 0) && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-blue-600/90 backdrop-blur-md px-5 py-2.5 rounded-full shadow-[0_0_30px_rgba(59,130,246,0.5)] flex items-center gap-4 animate-bounce">
          <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
          <span className="text-[11px] font-black text-white uppercase tracking-widest whitespace-nowrap">
            云端渲染中: {runningCount} 正在生成 / {pendingCount} 队列排队
          </span>
        </div>
      )}
    </ResponsiveShell>
  );
};

export default App;
