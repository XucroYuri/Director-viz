import { useState, useEffect, useCallback } from 'react';
import { AppPhase, Asset, Shot } from '../types';
import { DEFAULT_STYLE } from '../constants';
import { imageStoreGet, imgKey } from './useImageStore';

const STORAGE_KEYS = {
  PHASE: 'omni_v4_phase',
  SCRIPT: 'omni_v4_script_input',
  PROJECT_METADATA: 'omni_v4_project_meta',
  SHOTS: 'omni_v4_shots_data',
  ASSET_BANK: 'omni_v4_asset_bank',
  ACTIVE_SHOT: 'omni_v4_active_shot_id'
};

/**
 * 持久化分层原则：
 *  - localStorage 只存轻量元数据（绝不存储大体积 Base64 图像），避免配额溢出。
 *  - 图像字段（Asset.refImage、Shot.masterGridImage、Shot.results[]）单独存 IndexedDB，
 *    刷新后由 useImageStore 异步回填。
 *  - 所有 JSON 解析均包裹 try/catch，损坏数据回退默认值而非白屏。
 */

// 安全解析 localStorage JSON：损坏即回退默认值
function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn("[Persistence] 本地数据解析失败，已回退默认值:", e);
    return fallback;
  }
}

// 序列化到 localStorage 前的图像剥离
const stripImagesFromAssetBank = (bank: any) => ({
  ...bank,
  characters: (bank.characters || []).map((a: Asset) => ({ ...a, refImage: undefined })),
  scenes: (bank.scenes || []).map((a: Asset) => ({ ...a, refImage: undefined })),
  props: (bank.props || []).map((a: Asset) => ({ ...a, refImage: undefined })),
});

const stripImagesFromShots = (shots: Shot[]) =>
  shots.map((s) => ({
    ...s,
    masterGridImage: undefined,
    results: undefined,
  }));

export const usePersistence = () => {
  const [phase, setPhase] = useState<AppPhase>(() =>
    (localStorage.getItem(STORAGE_KEYS.PHASE) as AppPhase) || AppPhase.SCRIPT_IMPORT
  );
  const [scriptInput, setScriptInput] = useState(() =>
    localStorage.getItem(STORAGE_KEYS.SCRIPT) || ''
  );

  const [assetBank, setAssetBankBase] = useState(() =>
    safeParse<any>(localStorage.getItem(STORAGE_KEYS.ASSET_BANK), {
      artStyle: DEFAULT_STYLE,
      characters: [],
      scenes: [],
      props: [],
    })
  );
  const [projectMeta, setProjectMeta] = useState(() =>
    safeParse<any>(localStorage.getItem(STORAGE_KEYS.PROJECT_METADATA), {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      globalContext: '',
      aspectRatio: '16:9',
      resolution: '4K',
    })
  );
  const [shots, setShotsBase] = useState<Shot[]>(() =>
    safeParse<Shot[]>(localStorage.getItem(STORAGE_KEYS.SHOTS), [])
  );
  const [activeShotId, setActiveShotId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.ACTIVE_SHOT)
  );

  // setter 封装：同时更新运行态（含图像字段），兼容入参为值或更新函数
  const setAssetBank = useCallback((next: any) => {
    setAssetBankBase((prev) => (typeof next === 'function' ? next(prev) : next));
  }, []);

  const setShots = useCallback((next: Shot[] | ((prev: Shot[]) => Shot[])) => {
    setShotsBase((prev) => (typeof next === 'function' ? next(prev) : next));
  }, []);

  // 持久化元数据（每次运行态变化时写 localStorage 的剥离版）
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PHASE, phase);
      localStorage.setItem(STORAGE_KEYS.SCRIPT, scriptInput);
      localStorage.setItem(STORAGE_KEYS.ASSET_BANK, JSON.stringify(stripImagesFromAssetBank(assetBank)));
      localStorage.setItem(STORAGE_KEYS.PROJECT_METADATA, JSON.stringify(projectMeta));
      localStorage.setItem(STORAGE_KEYS.SHOTS, JSON.stringify(stripImagesFromShots(shots)));
      if (activeShotId) localStorage.setItem(STORAGE_KEYS.ACTIVE_SHOT, activeShotId);
    } catch (e) {
      // 元数据体积仍然超限时静默降级，不阻塞主流程
      console.warn("[Persistence] 本地元数据写入失败（配额不足）:", e);
    }
  }, [phase, scriptInput, assetBank, projectMeta, shots, activeShotId]);

  // 刷新后从 IndexedDB 回填图像字段
  const [imageHydrated, setImageHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const restoredAssets = { ...assetBank };
      const restoredShots = [...shots];

      // 资产参考图
      for (const type of ['characters', 'scenes', 'props'] as const) {
        for (const a of restoredAssets[type] || []) {
          const img = await imageStoreGet(imgKey.asset(a.id));
          if (img && !cancelled) a.refImage = img;
        }
      }

      // 镜头母图 + 切图
      for (const s of restoredShots) {
        const master = await imageStoreGet(imgKey.shotMaster(s.id));
        if (master && !cancelled) s.masterGridImage = master;
        const results: string[] = [];
        for (let i = 0; i < 9; i++) {
          const slice = await imageStoreGet(imgKey.shotSlice(s.id, i));
          if (slice && !cancelled) results[i] = slice;
          else break;
        }
        if (results.length > 0 && !cancelled) s.results = results;
      }

      if (!cancelled) {
        setAssetBankBase(restoredAssets);
        setShotsBase(restoredShots);
        setImageHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // 仅在首次挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    phase, setPhase,
    scriptInput, setScriptInput,
    assetBank, setAssetBank,
    projectMeta, setProjectMeta,
    shots, setShots,
    activeShotId, setActiveShotId,
    imageHydrated,
  };
};
