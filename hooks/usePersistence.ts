
import { useState, useEffect } from 'react';
import { AppPhase, Shot } from '../types';
import { DEFAULT_STYLE } from '../constants';

const STORAGE_KEYS = {
  PHASE: 'omni_v4_phase',
  SCRIPT: 'omni_v4_script_input',
  PROJECT_METADATA: 'omni_v4_project_meta',
  SHOTS: 'omni_v4_shots_data',
  ASSET_BANK: 'omni_v4_asset_bank',
  ACTIVE_SHOT: 'omni_v4_active_shot_id'
};

export const usePersistence = () => {
  const [phase, setPhase] = useState<AppPhase>(() => 
    (localStorage.getItem(STORAGE_KEYS.PHASE) as AppPhase) || AppPhase.SCRIPT_IMPORT
  );
  const [scriptInput, setScriptInput] = useState(() => 
    localStorage.getItem(STORAGE_KEYS.SCRIPT) || ''
  );
  const [assetBank, setAssetBank] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ASSET_BANK);
    return saved ? JSON.parse(saved) : { artStyle: DEFAULT_STYLE, characters: [], scenes: [], props: [] };
  });
  const [projectMeta, setProjectMeta] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECT_METADATA);
    return saved ? JSON.parse(saved) : {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      globalContext: '', aspectRatio: '16:9', resolution: '4K',
    };
  });
  const [shots, setShots] = useState<Shot[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SHOTS);
    return saved ? JSON.parse(saved) : [];
  });
  const [activeShotId, setActiveShotId] = useState<string | null>(() => 
    localStorage.getItem(STORAGE_KEYS.ACTIVE_SHOT)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PHASE, phase);
    localStorage.setItem(STORAGE_KEYS.SCRIPT, scriptInput);
    localStorage.setItem(STORAGE_KEYS.ASSET_BANK, JSON.stringify(assetBank));
    localStorage.setItem(STORAGE_KEYS.PROJECT_METADATA, JSON.stringify(projectMeta));
    localStorage.setItem(STORAGE_KEYS.SHOTS, JSON.stringify(shots));
    if (activeShotId) localStorage.setItem(STORAGE_KEYS.ACTIVE_SHOT, activeShotId);
  }, [phase, scriptInput, assetBank, projectMeta, shots, activeShotId]);

  return {
    phase, setPhase,
    scriptInput, setScriptInput,
    assetBank, setAssetBank,
    projectMeta, setProjectMeta,
    shots, setShots,
    activeShotId, setActiveShotId
  };
};
