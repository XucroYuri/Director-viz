/**
 * Director-viz 后端代理服务
 * 职责：承接前端的 Gemini 生成请求，持有 GEMINI_API_KEY 于服务端，
 *       复用 @google/genai SDK，向前端返回归一化结果（绝不回传 key）。
 *
 * 契约（前端 geminiService 调用对应）：
 *   POST /api/genai/generateContent
 *   body: {
 *     kind: 'text' | 'image',
 *     model: string,
 *     prompt: string,
 *     systemInstruction?: string,
 *     responseMimeType?: string,
 *     imageConfig?: { aspectRatio: string; imageSize: string },
 *     refImages?: string[]            // dataURL 数组，URL/base64 皆可
 *   }
 *   resp: { text: string } | { imageDataUrl: string }
 */
import http from 'node:http';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3001;
const MAX_BODY = 10 * 1024 * 1024; // 10MB，容纳 refImages 的 base64

function send(res, status, payload) {
  const body = JSON.stringify({ ok: status < 400, ...payload });
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// 从 dataURL 解析 mime 与 base64
function resolveRefImage(ref) {
  if (!ref || typeof ref !== 'string') return null;
  const commaIdx = ref.indexOf(',');
  const mime = commaIdx > 0 ? ref.slice(5, commaIdx).split(';')[0] || 'image/png' : 'image/png';
  const data = commaIdx > 0 ? ref.slice(commaIdx + 1) : ref;
  return { data, mimeType: mime };
}

async function handleGenerateContent(body) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('服务端未配置 GEMINI_API_KEY');
    err.status = 503;
    throw err;
  }
  if (!body || typeof body !== 'object') {
    const err = new Error('请求体必须是 JSON 对象');
    err.status = 400;
    throw err;
  }
  if (body.kind !== 'text' && body.kind !== 'image') {
    const err = new Error('kind 必须是 text 或 image');
    err.status = 400;
    throw err;
  }
  if (!body.model || typeof body.prompt !== 'string') {
    const err = new Error('缺少 model 或 prompt');
    err.status = 400;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });

  if (body.kind === 'text') {
    const contents = body.prompt;
    const config = {};
    if (body.systemInstruction) config.systemInstruction = body.systemInstruction;
    if (body.responseMimeType) config.responseMimeType = body.responseMimeType;
    const response = await ai.models.generateContent({
      model: body.model,
      contents,
      config,
    });
    return { text: response.text || '' };
  }

  // kind === 'image'
  const parts = [{ text: body.prompt }];
  if (Array.isArray(body.refImages)) {
    for (const ref of body.refImages) {
      const inline = resolveRefImage(ref);
      if (inline) parts.push({ inlineData: inline });
    }
  }
  const response = await ai.models.generateContent({
    model: body.model,
    contents: { parts },
    config: { imageConfig: body.imageConfig || {} },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      const mime = part.inlineData.mimeType || 'image/png';
      return { imageDataUrl: `data:${mime};base64,${part.inlineData.data}` };
    }
  }
  const err = new Error('模型未返回图像数据 Part');
  err.status = 502;
  throw err;
}

const server = http.createServer(async (req, res) => {
  // 简单的 CORS：前端与代理在 dev 下同源（Vite 转发 /api），生产也同源；
  // 此处放宽为允许任何来源以便本地 curl/跨端口调试。
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (req.method === 'POST' && req.url === '/api/genai/generateContent') {
      const raw = await readBody(req);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        send(res, 400, { error: '请求体不是合法 JSON' });
        return;
      }
      const result = await handleGenerateContent(body);
      send(res, 200, result);
      return;
    }

    // 健康检查 / 其它
    if (req.method === 'GET' && req.url === '/health') {
      send(res, 200, { status: 'ok' });
      return;
    }
    send(res, 404, { error: 'Not Found' });
  } catch (e) {
    const status = e.status || 500;
    console.error(`[backend] ${req.method} ${req.url} -> ${status}:`, e.message);
    send(res, status, { error: e.message || '内部错误' });
  }
});

server.listen(PORT, () => {
  console.log(`[backend] proxy listening on :${PORT}`);
});
