# 构建阶段
FROM node:22-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖（包括 devDependencies，构建需要）
# 使用 npm ci 进行确定性安装，如果失败则回退到 npm install
RUN npm ci --production=false 2>&1 || npm install

# 复制源代码
COPY . .

# 确保 public 目录存在（Next.js 需要它）
RUN mkdir -p public

# 构建应用
RUN npm run build

# 运行阶段
FROM node:22-alpine

ARG APP_PORT=7079
ENV PORT=${APP_PORT}
ENV NODE_ENV=production
# 监听所有接口，便于 Nginx 等容器访问（否则只监听 127.0.0.1 会 Connection refused）
ENV HOSTNAME="0.0.0.0"

# 安装 curl 用于健康检查（如果需要）
RUN apk add --no-cache curl

WORKDIR /app

# 从构建阶段复制 standalone 输出（包含所有必要的文件）
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
# 复制 public 目录（构建阶段已确保存在）
COPY --from=builder /app/public ./public

EXPOSE ${APP_PORT}

# 健康检查：检查根路径响应（fronted-old 没有专门的健康检查端点）
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:${APP_PORT}/ > /dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
