
import { useState, useCallback } from 'react';

export interface Task {
  id: string;
  execute: () => Promise<void>;
}

export const useQueue = (maxConcurrent: number = 5) => {
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Task[]>([]);

  const processQueue = useCallback((currentRunning: Set<string>, currentPending: Task[]) => {
    if (currentRunning.size >= maxConcurrent || currentPending.length === 0) return;

    const [nextTask, ...remainingPending] = currentPending;
    const newRunning = new Set(currentRunning).add(nextTask.id);
    
    setRunning(newRunning);
    setPending(remainingPending);

    nextTask.execute().finally(() => {
      setRunning(prev => {
        const updated = new Set(prev);
        updated.delete(nextTask.id);
        // 触发下一轮检查
        setTimeout(() => setPending(p => {
          processQueue(updated, p);
          return p;
        }), 0);
        return updated;
      });
    });
  }, [maxConcurrent]);

  const addTask = useCallback((task: Task) => {
    setPending(prev => {
      const newPending = [...prev, task];
      setRunning(currRunning => {
        processQueue(currRunning, newPending);
        return currRunning;
      });
      return newPending;
    });
  }, [processQueue]);

  return { addTask, runningCount: running.size, pendingCount: pending.length, isRunning: (id: string) => running.has(id) };
};
