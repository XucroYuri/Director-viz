
import React, { useState, useEffect, useRef } from 'react';
import { Shot, ProjectState } from '../types';
import { generateMatrixPrompts, generateMasterGridPrompt, generateSingleImage } from '../services/geminiService';
import { REASSURING_MESSAGES, POSE_LABELS } from '../constants';
import { useImageProcessing } from '../hooks/useImageProcessing';
import { imageStorePut, imgKey } from '../hooks/useImageStore';
import { MatrixConsole } from './matrix/MatrixConsole';
import { MatrixSlot } from './matrix/MatrixSlot';
import { ThemeMode } from '../hooks/useTheme';
import { useQueue } from '../hooks/useQueue';

interface Props {
  shot: Shot;
  project: ProjectState;
  onUpdate: (updatedShot: Shot) => void;
  toggleNav?: () => void;
  toggleSidebar?: () => void;
  themeMode: ThemeMode;
  onCycleTheme: () => void;
  queue: ReturnType<typeof useQueue>;
}

export const ShotMatrix: React.FC<Props> = ({ shot, project, onUpdate, toggleNav, toggleSidebar, themeMode, onCycleTheme, queue }) => {
  const [isBusy, setIsBusy] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [activeSlots, setActiveSlots] = useState<Set<number>>(new Set());
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const { sliceImageIntoNine } = useImageProcessing();

  // 始终引用最新的 shot，避免异步执行时读到旧闭包快照（尤其是拖拽后的 matrixLayout 顺序）
  const shotRef = useRef(shot);
  shotRef.current = shot;

  // 始终基于最新 shot 的布局：从 ref 读取，杜绝拖拽后未重渲染即执行导致顺序错位
  const getLayout = (s: Shot = shotRef.current): number[] => s.matrixLayout || [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const layout = getLayout();

  useEffect(() => {
    let interval: any;
    if (isBusy) {
      interval = setInterval(() => setLoadingMsgIdx(p => (p + 1) % REASSURING_MESSAGES.length), 3500);
    }
    return () => clearInterval(interval);
  }, [isBusy]);

  const handlePreparePrompts = async () => {
    setIsBusy(true);
    try {
      const p = await generateMatrixPrompts(project.artStyle, project, shot);
      onUpdate({ ...shot, matrixPrompts: p, status: 'pending', matrixLayout: [0, 1, 2, 3, 4, 5, 6, 7, 8] });
    } catch (e) {
      console.error("机位分析失败:", e);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExecute = () => {
    const current = shotRef.current;
    if (!current.matrixPrompts) return;

    const currentLayout = getLayout(current);
    setIsBusy(true);
    onUpdate({ ...current, status: 'generating' });

    queue.enqueue({
      id: `execute-${current.id}`,
      execute: async () => {
        try {
          // 渲染时遵循当前自定义布局顺序（从 ref 读最新，避免旧快照）
          const orderedPrompts = currentLayout.map(idx => current.matrixPrompts![idx]);
          const mp = await generateMasterGridPrompt(project.artStyle, project, current, orderedPrompts);
          const allRefs = [
            ...project.characters.filter(c => mp.includes(c.name) && c.refImage).map(c => c.refImage!),
            ...project.scenes.filter(s => mp.includes(s.name) && s.refImage).map(s => s.refImage!),
            ...project.props.filter(p => mp.includes(p.name) && p.refImage).map(p => p.refImage!)
          ];
          const masterImg = await generateSingleImage(mp, project.aspectRatio, project.resolution, allRefs);
          const sliced = await sliceImageIntoNine(masterImg);

          // 注意：切分出来的 sliced 是按照 masterGrid 里的物理顺序。
          // 我们需要将其映射回原始逻辑索引，以便后续单机位重绘。
          const mappedResults = Array(9).fill('');
          currentLayout.forEach((logicalIdx, visualPos) => {
            mappedResults[logicalIdx] = sliced[visualPos];
          });

          // 图像持久化到 IndexedDB（不占 localStorage 配额），刷新后回填
          const finalResult: Shot = { ...current, masterGridImage: masterImg, results: mappedResults, status: 'completed' };
          onUpdate(finalResult);
          imgPersist(current.id, masterImg, mappedResults);

          setIsBusy(false);
        } catch (e: any) {
          console.error("全矩阵渲染失败:", e);
          const failed = shotRef.current;
          onUpdate({ ...failed, status: 'failed' });
          setIsBusy(false);
        }
      },
    });
  };

  // 把母图与 9 张切图异步写入 IndexedDB
  const imgPersist = (shotId: string, master: string, results: string[]) => {
    imageStorePut(imgKey.shotMaster(shotId), master).catch(() => {});
    results.forEach((r, idx) => {
      if (r) imageStorePut(imgKey.shotSlice(shotId, idx), r).catch(() => {});
    });
  };

  const handleDrop = (targetPos: number) => {
    if (draggedIdx === null) return;
    const newLayout = [...layout];
    const item = newLayout.splice(draggedIdx, 1)[0];
    newLayout.splice(targetPos, 0, item);
    onUpdate({ ...shot, matrixLayout: newLayout });
    setDraggedIdx(null);
  };

  const download = (data: string, idx: number, isMaster = false) => {
    const link = document.createElement('a');
    link.href = data;
    link.download = isMaster ? `SEQ${shot.id}_MASTER.png` : `SEQ${shot.id}_S${idx+1}_${POSE_LABELS[idx]}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col h-full bg-theme-canvas relative select-none overflow-hidden">
      <MatrixConsole 
        shot={shot} isBusy={isBusy} 
        onRefresh={handlePreparePrompts} 
        onExecute={handleExecute} 
        onDownload={() => download(shot.masterGridImage!, 0, true)} 
        toggleNav={toggleNav}
        toggleSidebar={toggleSidebar}
        themeMode={themeMode}
        onCycleTheme={onCycleTheme}
      />

      {isBusy && (
        <div className="absolute inset-0 z-[60] bg-theme-overlay flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="relative mb-10">
            <div className="w-20 h-20 border-[4px] border-theme-subtle border-t-[var(--accent)] rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-2 h-2 bg-[var(--accent)] rounded-full animate-ping"></div>
            </div>
          </div>
          <div className="text-base sm:text-xl font-black text-theme-primary italic text-center px-4 tracking-[0.12em] sm:tracking-widest max-w-xl leading-relaxed">
            {REASSURING_MESSAGES[loadingMsgIdx]}
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 custom-scrollbar">
        {!shot.matrixPrompts && !isBusy ? (
          <div className="h-full flex flex-col items-center justify-center gap-6 sm:gap-8 animate-in fade-in zoom-in-95 duration-700">
             <div className="p-5 sm:p-8 surface-panel rounded-[1.75rem] sm:rounded-[2.5rem] text-center max-w-lg">
                <div className="w-14 h-14 sm:w-16 sm:h-16 chip-accent rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6">
                  <svg className="w-7 h-7 sm:w-8 sm:h-8 text-theme-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeWidth="1.5"/></svg>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-theme-primary mb-3">机位分析就绪</h2>
                <p className="text-theme-muted text-[13px] sm:text-sm leading-relaxed mb-6 sm:mb-8">
                  系统已准备好根据剧本描述穷举 9 个专业电影机位。您可以自由调整机位显示顺序。
                </p>
                <button 
                  onClick={handlePreparePrompts}
                  className="w-full py-3.5 sm:py-4 btn-primary font-black text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.3em] rounded-2xl active:scale-95 touch-target"
                >
                  开始机位分析 (AI Analysis)
                </button>
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-[1600px] mx-auto pb-24 sm:pb-20">
            {layout.map((logicalIdx, visualPos) => (
              <div 
                key={logicalIdx}
                draggable={!isBusy}
                onDragStart={() => setDraggedIdx(visualPos)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(visualPos)}
                className={`transition-opacity duration-300 ${draggedIdx === visualPos ? 'opacity-20' : 'opacity-100'}`}
              >
                <MatrixSlot 
                  index={logicalIdx} aspectRatio={project.aspectRatio} 
                  prompt={shot.matrixPrompts?.[logicalIdx] || ''} 
                  image={shot.results?.[logicalIdx]} 
                  isRendering={activeSlots.has(logicalIdx)} 
                  onRedraw={async () => {
                    const s = shotRef.current;
                    const prompt = s.matrixPrompts![logicalIdx];
                    setActiveSlots(p => new Set(p).add(logicalIdx));
                    queue.enqueue({
                      id: `redraw-${s.id}-${logicalIdx}`,
                      execute: async () => {
                        try {
                          const img = await generateSingleImage(prompt, project.aspectRatio, "1K");
                          // 重绘结果持久化到 IndexedDB
                          imageStorePut(imgKey.shotSlice(s.id, logicalIdx), img).catch(() => {});
                          const nr = [...(s.results || Array(9).fill(''))]; nr[logicalIdx] = img;
                          onUpdate({ ...s, results: nr });
                        } finally {
                          setActiveSlots(p => { const n = new Set(p); n.delete(logicalIdx); return n; });
                        }
                      },
                    });
                  }}
                  onDownload={() => download(shot.results![logicalIdx], logicalIdx)} 
                  onPromptChange={(val) => {
                    const n = [...(shot.matrixPrompts || [])]; n[logicalIdx] = val;
                    onUpdate({ ...shot, matrixPrompts: n });
                  }} 
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {shot.matrixPrompts && shot.status === 'pending' && !isBusy && (
        <div className="fixed bottom-3 sm:bottom-10 left-1/2 -translate-x-1/2 z-[55] animate-in slide-in-from-bottom-8 duration-700 w-[calc(100vw-1rem)] sm:w-auto">
           <div className="bg-theme-glass backdrop-blur-3xl border border-theme-strong p-3 sm:p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="pl-2 sm:pl-6 pr-1 sm:pr-2">
                 <p className="text-[11px] sm:text-[10px] font-black text-theme-accent uppercase tracking-[0.18em] sm:tracking-widest mb-0.5">确认预览矩阵</p>
                 <p className="text-[10px] sm:text-[9px] text-theme-muted uppercase tracking-normal sm:tracking-tighter leading-relaxed">长按机位可拖拽调整布局顺序，微调满意后点击右侧按钮渲染</p>
              </div>
              <button 
                onClick={handleExecute}
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 btn-primary transition-all rounded-xl font-black text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] active:scale-95 touch-target"
              >
                确认并渲染 (Confirm & Render)
              </button>
           </div>
        </div>
      )}
    </div>
  );
};
