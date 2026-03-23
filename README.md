# 前端项目 (fronted-old)

基于 Next.js 14 的前端应用，采用内部网络架构，与 nginx 反向代理配合使用。

## 🏗️ 架构特点

- ✅ **内部网络部署**：不暴露端口到宿主机，只能通过 nginx 访问
- ✅ **Docker 容器化**：使用 multi-stage 构建优化镜像大小
- ✅ **自动化部署**：GitLab CI/CD 自动构建和部署
- ✅ **健康检查**：内置健康检查机制
- ✅ **生产优化**：standalone 模式，性能优化

## 📚 文档

- [部署文档](./DEPLOYMENT.md) - 详细的部署指南和故障排查
- [Docker Compose 示例](./docker-compose.example.yml) - 可选的 docker-compose 配置

## 🚀 快速开始

### 本地开发

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

### Environment Setup

1. Copy the example environment file:

```bash
cp .env.example .env.local
```

2. Edit `.env.local` and configure the following variables:

```env
# Required: Your backend API base URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000

# Optional: Google OAuth Client ID (for frontend-initiated Google login)
# If not set, the app will use backend-initiated OAuth flow
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id-here.apps.googleusercontent.com
```

### Running the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:7079](http://localhost:7079) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 🐳 Docker 部署

### 构建镜像

```bash
docker build -t fronted-old:latest .
```

### 运行容器（内部网络模式）

```bash
# 创建网络（如果不存在）
docker network create nginx_network

# 启动容器（不映射端口）
docker run -d \
  --name fronted-old-app \
  --restart unless-stopped \
  --network nginx_network \
  -e PORT=7079 \
  -e HOSTNAME="0.0.0.0" \
  fronted-old:latest
```

**重要**：容器不应该映射端口到宿主机（不要使用 `-p 7079:7079`），只能通过 nginx 容器访问。

## 📦 生产部署

### 使用 GitLab CI/CD（推荐）

1. 配置 CI/CD 变量（在 GitLab 项目设置中）
2. 推送代码到对应分支：
   - `develop` → 自动部署到测试环境
   - `main` → 自动部署到生产环境

详见 [部署文档](./DEPLOYMENT.md)

## 🔍 验证部署

```bash
# ✅ 从 nginx 容器访问（应该成功）
docker exec testnginx-proxy wget -O- http://fronted-old-app:7079

# ❌ 从宿主机直接访问（应该失败，这是正确的）
curl http://localhost:7079

# ✅ 通过 nginx 访问（应该成功）
curl http://fronted.ok777.io
```

## 🛠️ 开发工具

```bash
# 代码格式化
npm run format

# 代码检查
npm run lint

# 修复 lint 问题
npm run lint:fix

# 类型检查
npm run type-check
```

## 📖 Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## 🔗 相关项目

- **Nginx 配置项目**: `/home/zheguo/projcet/testnginx`
- **后端项目**: testrust-app
- **管理端项目**: testpro-app

## 🆘 故障排查

详见 [部署文档](./DEPLOYMENT.md) 中的"常见问题"章节。
