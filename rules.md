
# Omni-Director Pre-viz Workstation 开发规范 (Rules)

## 1. 核心开发理念
- **Vibe Coding 优先**：保持组件的小型化与功能单一职责。
- **SPA 无缝体验**：禁止使用传统的页面跳转，所有状态流转应在单一 React 挂载点下完成。
- **中文注释**：除专业影视/技术术语外，所有代码注释必须使用中文。

## 2. 技术与响应式规范
- **组件限制**：单个 `.tsx` 文件代码行数禁止超过 200 行。若超过，必须进行逻辑或 UI 拆分。
- **响应式设计**：
  - Mobile (< 640px): 矩阵单列展示，侧边栏抽屉化。
  - Tablet (640px - 1024px): 矩阵双列展示。
  - Desktop (> 1024px): 完整三列布局，侧边栏常驻。
- **状态持久化**：使用 `localStorage` 自动同步 `ProjectState` 与 `AssetBank`，确保刷新后工作现场 100% 恢复。

## 3. 算力与模型
- **模型强制规范**：
  - 核心逻辑：`gemini-3-flash-preview`
  - 生图母片：`gemini-3-pro-image-preview`
- **并发策略**：生产环境维持最大 5 个并发执行任务，超过则自动进入排队队列。

## 4. 纠偏纠错方法
- **布局塌陷**：优先检查 Tailwind 的 `min-w-0` 与 `overflow-hidden` 属性，防止 Flex 子元素撑破布局。
- **状态不同步**：确保 `usePersistence` 是数据流的唯一真相来源，子组件严禁私自维护持久化状态副本。
