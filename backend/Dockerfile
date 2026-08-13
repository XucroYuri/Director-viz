FROM node:22-alpine

WORKDIR /app

# 复用根依赖（@google/genai 已在根 package.json）
COPY package.json package-lock.json ./
COPY docker/dev-entrypoint.sh /usr/local/bin/dev-entrypoint.sh
RUN chmod +x /usr/local/bin/dev-entrypoint.sh

COPY server/ ./server/

ENV NODE_ENV=production
EXPOSE 3001

# 复用根 entrypoint：node_modules 为空时先 npm ci，再执行 CMD
ENTRYPOINT ["dev-entrypoint.sh"]
CMD ["node", "server/server.mjs"]

