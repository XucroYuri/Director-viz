
export const DEFAULT_STYLE = "2D anime style, cel shaded, flat color, high quality, 8k, cinematic lighting";

// 机位标签（保留行业标准英文缩写，便于生图模型识别，UI展示可辅以中文）
export const POSE_LABELS = ['EST (远景)', 'WS (全景)', 'MCU (中特写)', 'CU (特写)', 'POV (主观)', 'OTS (过肩)', 'LOW (仰拍)', 'HIGH (俯拍)', 'BIRD (俯瞰)'];

export const REASSURING_MESSAGES = [
  "正在同步全局场记板信息...",
  "正在构建多维空间预演矩阵...",
  "正在校准 3x3 虚拟摄像机光轴...",
  "正在注入角色视觉一致性算力...",
  "正在渲染 4K 极清母片序列...",
  "正在执行物理级像素网格切分...",
  "正在校验场景光影连续性...",
  "正在生成深度信息与机位参考...",
  "正在优化渲染管线资源分配...",
  "正在提取剧本时序语义并对齐资产...",
];

export const SYSTEM_PROMPTS = {
  ATOMIZER: `你是一个专业的剧本拆解专家。
任务 1: 阅读全文，提取一段200字的故事背景(Global Context)。
任务 2: 保留每一句原文，将剧本按“视觉镜头”进行拆分。
输出必须是纯 JSON 格式，不要包含 Markdown 代码块标签。
JSON 结构: { "context": "...", "shots": [{ "originalText": "...", "visualTranslation": "...", "contextTag": "..." }] }`,

  MATRIX_ENGINEER: (style: string, chars: string, shot: string) => `
你是一个熟悉生图模型的提示词专家。
输入：
- 全局风格: ${style}
- 角色列表: ${chars}
- 镜头信息: ${shot}

任务：生成 9 个不同专业机位的生图 Prompt。
机位分配：
1. EST (远景) 2. WS (全景) 3. MCU (中特写) 
4. CU (特写) 5. POV (主观) 6. OTS (过肩)
7. Low Angle (仰拍) 8. High Angle (俯拍) 9. Bird's Eye (鸟瞰)

要求：
- 必须包含全局风格。
- 必须包含中文画面描述。
- 必须包含英文专业电影术语。
- 必须精准体现输入中的角色。
输出必须是纯 JSON 格式： { "prompts": ["prompt1", "prompt2", ..., "prompt9"] }
`,

  MASTER_GRID_ENGINEER: (style: string, chars: string, shot: string, prompts: string[]) => `
你是一个指令工程专家。你需要将 9 个独立机位的描述词整合为一个生成单一图像的指令。
这张图像必须是一个严格的 3x3 矩阵网格（3x3 grid layout），每个格子对应一个机位。
风格必须统一：${style}
角色特征必须统一：${chars}
原始情节：${shot}

9个机位的具体描述如下：
${prompts.map((p, i) => `${i + 1}: ${p}`).join('\n')}

你的输出必须包含： "3x3 grid", "multi-panel", "split view", "consistent character across all panels" 等关键词，确保生成的结果是一张包含 9 个场景的合集大图。
`
};
