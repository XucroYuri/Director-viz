
import { GoogleGenAI } from "@google/genai";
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

// 获取 AI 实例
// Initializing the client instance right before making an API call ensures it always uses the most up-to-date API key.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * 剧本时序拆解 (Narrative Atomization)
 */
export const parseScript = async (scriptText: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: `请解析以下剧本并进行视觉化拆解：\n\n${scriptText}`,
    config: {
      systemInstruction: SYSTEM_PROMPTS.ATOMIZER,
      responseMimeType: "application/json"
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("[Service] 剧本解析失败:", e);
    throw e;
  }
};

/**
 * 九机位 Prompt 穷举 (Matrix Engineering)
 */
export const generateMatrixPrompts = async (style: string, assetBank: any, shot: any) => {
  const ai = getAI();
  
  // 构造更丰富的资产上下文
  const charStr = assetBank.characters?.map((c: any) => `Character ${c.name}: ${c.description}`).join("; ") || "";
  const sceneStr = assetBank.scenes?.map((s: any) => `Environment ${s.name}: ${s.description}`).join("; ") || "";
  const propStr = assetBank.props?.map((p: any) => `Object ${p.name}: ${p.description}`).join("; ") || "";
  
  const totalContext = `Art Style: ${style}\nCharacters: ${charStr}\nScenes: ${sceneStr}\nProps: ${propStr}`;

  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: `基于以下镜头信息生成九机位矩阵描述：\n${shot.visualTranslation}`,
    config: {
      systemInstruction: SYSTEM_PROMPTS.MATRIX_ENGINEER(style, totalContext, shot.visualTranslation),
      responseMimeType: "application/json"
    }
  });

  try {
    return JSON.parse(response.text || '{}').prompts;
  } catch (e) {
    console.warn("[Service] 矩阵描述生成失败，使用降级策略");
    return Array(9).fill(shot.visualTranslation); 
  }
};

/**
 * 生成 3x3 矩阵大图指令 (Master Grid Engineering)
 */
export const generateMasterGridPrompt = async (style: string, assetBank: any, shot: any, subPrompts: string[]) => {
  const ai = getAI();
  
  const charStr = assetBank.characters?.map((c: any) => c.name).join(", ") || "";
  const sceneStr = assetBank.scenes?.map((s: any) => s.name).join(", ") || "";
  const propStr = assetBank.props?.map((p: any) => p.name).join(", ") || "";
  
  const assetContext = `Characters: ${charStr}; Scenes: ${sceneStr}; Props: ${propStr}`;

  const response = await ai.models.generateContent({
    model: MODELS.TEXT,
    contents: "将 9 个机位整合为单一 3x3 矩阵大图指令。",
    config: {
      systemInstruction: SYSTEM_PROMPTS.MASTER_GRID_ENGINEER(style, assetContext, shot.visualTranslation, subPrompts),
    }
  });
  return response.text?.trim() || "";
};

/**
 * 图像生产核心 (Production)
 * 支持 1K/2K/4K 分辨率切换与一致性引用
 */
export const generateSingleImage = async (prompt: string, aspectRatio: string, imageSize: string, refImages?: string[]) => {
  const ai = getAI();
  const parts: any[] = [{ text: prompt }];
  
  // 注入资产参考图以强制维持视觉一致性
  if (refImages && refImages.length > 0) {
    for (const ref of refImages) {
      const base64Data = ref.split(',')[1] || ref;
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: 'image/png'
        }
      });
    }
  }

  const targetModel = (imageSize === '4K' || imageSize === '2K') ? MODELS.IMAGE : MODELS.FAST_IMAGE;

  try {
    const response = await ai.models.generateContent({
      model: targetModel,
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: imageSize as any
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      // Find the image part as response might contain text parts as well.
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("模型未返回图像数据 Part");
  } catch (e: any) {
    // If request fails with "Requested entity was not found.", prompt for key selection again as per guidelines.
    if (e.message?.includes("Requested entity was not found.") && typeof window !== 'undefined' && (window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
    }
    throw e;
  }
};
