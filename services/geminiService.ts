import { AssetBank, Shot } from "../types";
import { SYSTEM_PROMPTS } from "../constants";

/**
 * 核心模型配置
 * 默认使用 Gemini 3 系列
 */
const MODELS = {
  TEXT: 'gemini-3-flash-preview', // 默认文本逻辑引擎
  IMAGE: 'gemini-3-pro-image-preview', // 绘图母片引擎 (Nano Banana Pro)
  FAST_IMAGE: 'gemini-2.5-flash-image', // 单机位重绘引擎 (Nano Banana)
};

// ——— 开发联调 Mock（仅占位 VITE_ 哨兵生效；请求后端时永不走此路径）———
// 用于在缺少 GEMINI_API_KEY 的本地/CI 环境中依然可验证 UI 全链路（队列/持久化/切图）。
const DEV_MOCK_SENTINEL = 'placeholder-dev-key';
const isMockDev = () => (import.meta as any).env?.VITE_GEMINI_API_KEY === DEV_MOCK_SENTINEL;

// 生成一张可被 sliceImageIntoNine 切分的 3x3 伪母图（不同格子颜色不同，便于肉眼核对顺序）
const mockMasterImage = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;
  const palette = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#1abc9c', '#fd79a8', '#a29bfe'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillStyle = palette[r * 3 + c];
      ctx.fillRect(c * 100, r * 100, 100, 100);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText(String(r * 3 + c + 1), c * 100 + 36, r * 100 + 60);
    }
  }
  return canvas.toDataURL('image/png');
};
const mockSlice = (idx: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#1abc9c', '#fd79a8', '#a29bfe'][idx];
  ctx.fillRect(0, 0, 100, 100);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(String(idx + 1), 30, 62);
  return canvas.toDataURL('image/png');
};

/**
 * 统一代理调用：把 4 个生成函数归一化成对后端 /api/genai/generateContent 的转发。
 * 前端不持有 API key，也未引入 @google/genai，key 只存在于服务端。
 */
async function proxyGenAI(body: {
  kind: 'text' | 'image';
  model: string;
  prompt: string;
  systemInstruction?: string;
  responseMimeType?: string;
  imageConfig?: { aspectRatio: string; imageSize: string };
  refImages?: string[];
}): Promise<{ text?: string; imageDataUrl?: string }> {
  const res = await fetch('/api/genai/generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data: any;
  try {
    data = await res.json();
  } catch {
    throw new Error(`代理返回非法 JSON (HTTP ${res.status})`);
  }
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `代理请求失败 (HTTP ${res.status})`);
  }
  return data;
}

/**
 * 剧本时序拆解 (Narrative Atomization)
 */
export interface ParseScriptResult {
  context: string;
  shots: { originalText: string; visualTranslation: string; contextTag: string }[];
}

export const parseScript = async (scriptText: string): Promise<ParseScriptResult> => {
  if (isMockDev()) {
    // 假锁：把输入的每一行拆成一个"镜头"，便于在无 key 环境驱动全链路
    const lines = scriptText.split('\n').filter((l) => l.trim());
    const shots = lines.map((l, i) => ({
      originalText: l,
      visualTranslation: `镜头${i + 1}: ${l}`,
      contextTag: `MOCK-SEQ-${i + 1}`,
    }));
    return { context: "开发联调用 Mock 全局背景", shots };
  }

  const data = await proxyGenAI({
    kind: 'text',
    model: MODELS.TEXT,
    prompt: `请解析以下剧本并进行视觉化拆解：\n\n${scriptText}`,
    systemInstruction: SYSTEM_PROMPTS.ATOMIZER,
    responseMimeType: 'application/json',
  });

  try {
    return JSON.parse(data.text || '{}') as ParseScriptResult;
  } catch (e) {
    console.error("[Service] 剧本解析失败:", e);
    throw e;
  }
};

/**
 * 九机位 Prompt 穷举 (Matrix Engineering)
 */
export const generateMatrixPrompts = async (style: string, assetBank: AssetBank, shot: Shot): Promise<string[]> => {
  if (isMockDev()) {
    // 生成 9 个占位机位描述，跳过真实推理
    return Array.from({ length: 9 }, (_, i) => `${shot.visualTranslation} · 机位${i + 1} (${style})`);
  }

  // 构造更丰富的资产上下文
  const charStr = assetBank.characters?.map((c) => `Character ${c.name}: ${c.description}`).join("; ") || "";
  const sceneStr = assetBank.scenes?.map((s) => `Environment ${s.name}: ${s.description}`).join("; ") || "";
  const propStr = assetBank.props?.map((p) => `Object ${p.name}: ${p.description}`).join("; ") || "";
  const totalContext = `Art Style: ${style}\nCharacters: ${charStr}\nScenes: ${sceneStr}\nProps: ${propStr}`;

  const data = await proxyGenAI({
    kind: 'text',
    model: MODELS.TEXT,
    prompt: `基于以下镜头信息生成九机位矩阵描述：\n${shot.visualTranslation}`,
    systemInstruction: SYSTEM_PROMPTS.MATRIX_ENGINEER(style, totalContext, shot.visualTranslation),
    responseMimeType: 'application/json',
  });

  try {
    return JSON.parse(data.text || '{}').prompts;
  } catch (e) {
    console.warn("[Service] 矩阵描述生成失败，使用降级策略");
    return Array(9).fill(shot.visualTranslation);
  }
};

/**
 * 生成 3x3 矩阵大图指令 (Master Grid Engineering)
 */
export const generateMasterGridPrompt = async (style: string, assetBank: AssetBank, shot: Shot, subPrompts: string[]): Promise<string> => {
  if (isMockDev()) {
    return `MOCK 3x3 grid master for ${shot.id}`;
  }

  const charStr = assetBank.characters?.map((c) => c.name).join(", ") || "";
  const sceneStr = assetBank.scenes?.map((s: { name?: string }) => s.name).join(", ") || "";
  const propStr = assetBank.props?.map((p: { name?: string }) => p.name).join(", ") || "";
  const assetContext = `Characters: ${charStr}; Scenes: ${sceneStr}; Props: ${propStr}`;

  const data = await proxyGenAI({
    kind: 'text',
    model: MODELS.TEXT,
    prompt: "将 9 个机位整合为单一 3x3 矩阵大图指令。",
    systemInstruction: SYSTEM_PROMPTS.MASTER_GRID_ENGINEER(style, assetContext, shot.visualTranslation, subPrompts),
  });
  return data.text?.trim() || "";
};

/**
 * 图像生产核心 (Production)
 * 支持 1K/2K/4K 分辨率切换与一致性引用
 */
export const generateSingleImage = async (prompt: string, aspectRatio: string, imageSize: string, refImages?: string[]): Promise<string> => {
  if (isMockDev()) {
    // 模拟异步生成，带固定延迟以让并发队列可观察
    await new Promise((r) => setTimeout(r, 1500));
    // 母图指令 → 返回 3x3 合成图（供切片）；否则按 prompt 散列返回专属占位格，便于核对映射
    if (prompt.startsWith('MOCK 3x3')) return mockMasterImage();
    let h = 0;
    for (let i = 0; i < prompt.length; i++) h = (h * 31 + prompt.charCodeAt(i)) >>> 0;
    return mockSlice(h % 9);
  }

  const targetModel = (imageSize === '4K' || imageSize === '2K') ? MODELS.IMAGE : MODELS.FAST_IMAGE;

  const data = await proxyGenAI({
    kind: 'image',
    model: targetModel,
    prompt,
    imageConfig: { aspectRatio, imageSize },
    refImages,
  });

  if (data.imageDataUrl) {
    return data.imageDataUrl;
  }
  throw new Error("模型未返回图像数据 Part");
};
