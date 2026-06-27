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

## 支持项目

<!-- SUPPORT-PROJECT:START -->
如果这个项目对你有帮助，可以自愿赞赏支持后续维护。赞赏不是付费咨询服务，也不构成任何结果承诺；请不要在转账备注中填写姓名、手机号、证件号等敏感信息。

<p align="center">
  <img src="https://raw.githubusercontent.com/XucroYuri/lever-gaokao/main/docs/assets/sponsor/alipay-card.png" alt="支付宝赞助二维码" width="260">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/XucroYuri/lever-gaokao/main/docs/assets/sponsor/wechat-reward-card.png" alt="微信赞赏二维码" width="260">
</p>

<p align="center"><strong>时不我待，功不唐捐</strong></p>
<!-- SUPPORT-PROJECT:END -->
