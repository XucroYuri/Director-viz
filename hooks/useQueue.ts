import { useState, useEffect, useCallback } from 'react';

export interface QueueTask {
  id: string;
  execute: () => Promise<void>;
}

/**
 * 全局渲染任务调度器（单一实例，受 maxConcurrent 并发闸门限制）。
 * 所有 AI 渲染任务必须通过 enqueue 提交，running/pending 计数才能真实反映调度。
 *
 * 采用"effect 驱动调度"：enqueue 只追加到 pending；本 effect 监视 [pending, running]，
 * 在条件满足时把 pending 头部任务提升为 running，避免在 setState 更新器内嵌套 setState
 * （React 19/StrictMode 下会导致计数丢失），保证并发闸门可靠生效。
 */
export const useQueue = (maxConcurrent: number = 5) => {
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<QueueTask[]>([]);

  useEffect(() => {
    if (maxConcurrent <= 0) return;

    const run = new Set(running);
    const pend = [...pending];

    let advanced = false;
    while (run.size < maxConcurrent && pend.length > 0) {
      const task = pend.shift()!;
      // 跳过已在 running 中的重复任务 id
      if (run.has(task.id)) continue;
      run.add(task.id);
      advanced = true;

      void task.execute()
        .catch((e) => {
          console.error("[Queue] 渲染任务执行失败:", e);
        })
        .finally(() => {
          // 任务完成：释放并发槽位，触发本 effect 重跑以拉起下一批排队任务。
          setRunning((prev) => {
            const next = new Set(prev);
            next.delete(task.id);
            return next;
          });
        });
    }

    if (advanced) {
      setRunning(run);
      setPending(pend);
    }
  }, [pending, running, maxConcurrent]);

  const enqueue = useCallback((task: QueueTask) => {
    setPending((prev) => [...prev, task]);
  }, []);

  const isRunning = useCallback((id: string) => running.has(id), [running]);

  return { enqueue, isRunning, runningCount: running.size, pendingCount: pending.length };
};
