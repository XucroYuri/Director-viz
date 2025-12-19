
export enum AppPhase {
  SCRIPT_IMPORT = 'SCRIPT_IMPORT',
  WORKSPACE = 'WORKSPACE',
}

export interface Shot {
  id: string;
  originalText: string;
  visualTranslation: string;
  contextTag: string;
  matrixPrompts?: string[]; // 9个机位的Prompt
  matrixLayout?: number[]; // 新增：存储机位显示的索引顺序，如 [0, 1, 2, 3, 4, 5, 6, 7, 8]
  results?: string[]; // 9张生成的图片URL/Base64
  masterGridImage?: string; // 4K 母图
  status: 'pending' | 'generating' | 'completed' | 'failed';
  recognizedAssets?: { name: string; refImage: string }[]; // 该镜头识别到的特定资产
}

export interface Asset {
  id: string;
  name: string;
  refImage?: string; // Base64
  description: string;
  type: 'character' | 'scene' | 'prop';
}

export interface AssetBank {
  artStyle: string;
  characters: Asset[];
  scenes: Asset[];
  props: Asset[];
}

export interface ProjectState {
  id: string; // 项目唯一标识符，用于命名规范
  globalContext: string;
  artStyle: string;
  shots: Shot[];
  characters: Asset[];
  scenes: Asset[]; 
  props: Asset[];
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
  resolution: '1K' | '2K' | '4K';
}

export interface UIState {
  isNavOpen: boolean;
  isSidebarOpen: boolean;
  activeShotId: string | null;
}
