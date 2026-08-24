<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Director-viz

本项目支持两种本地运行模式，推荐优先使用 Docker，减少本机 `node_modules`/缓存膨胀。

## 推荐：Docker 本地开发

### 前置条件
- Docker Desktop (Docker Engine + Docker Compose)
- `.env.local` 中配置 `GEMINI_API_KEY`

### 启动
```bash
npm run docker:up
```
默认访问地址：
- [http://localhost:3000](http://localhost:3000)

如需强制重建镜像（例如 Dockerfile 或依赖策略变化）：
```bash
npm run docker:up:build
```

### 停止
```bash
npm run docker:down
```

### 清理 Docker 依赖数据
```bash
npm run docker:clean
```

## 可选：本机原生运行

```bash
npm ci
npm run dev
```

## 仓库/磁盘清理建议

清理本机依赖与构建产物：
```bash
rm -rf node_modules .npm-cache dist
```

如需进一步释放 Docker 占用（谨慎，会影响其他项目镜像/缓存）：
```bash
docker image prune -f
docker builder prune -f
```

