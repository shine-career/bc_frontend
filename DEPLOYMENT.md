# 前端项目部署文档

## 🏗️ 架构说明

本项目采用**内部网络架构**，与 nginx 反向代理配合使用：

```
外部用户
    ↓
宿主机:80/443 (nginx)
    ↓
nginx 容器 (testnginx-proxy)
    ↓
nginx_network (Docker 内部网络)
    ↓
前端容器 (fronted-old-app:7079) ← 不暴露到宿主机
```

### 安全特性

- ✅ **前端容器不暴露端口到宿主机**
- ✅ **只能通过 nginx 容器访问**
- ✅ **所有容器在同一内部网络**
- ✅ **统一的 SSL/TLS 终止点**

## 📦 部署方式

### 方式 1：GitLab CI/CD 自动部署（推荐）

#### 配置 CI/CD 变量

在 GitLab 项目设置中配置以下变量：

```
# 服务器配置（多台服务器用逗号分隔）
DEPLOY_HOST=72.62.67.170,47.239.208.201
DEPLOY_USER=root,root
SSH_PASSWORD=password1,password2

# Docker Registry 配置（自动配置，无需手动设置）
CI_REGISTRY=registry.jihulab.com
CI_REGISTRY_USER=your-username
CI_REGISTRY_PASSWORD=your-token
```

#### 部署流程

```bash
# 1. 推送到 develop 分支 → 自动部署到测试服务器（第一台）
git push origin develop

# 2. 推送到 main 分支 → 自动部署到所有生产服务器
git push origin main
```

### 方式 2：手动部署

#### 在服务器上执行

```bash
# 1. 登录服务器
ssh root@72.62.67.170

# 2. 停止并删除旧容器
docker stop fronted-old-app 2>/dev/null || true
docker rm fronted-old-app 2>/dev/null || true

# 3. 拉取最新镜像
docker login registry.jihulab.com
docker pull registry.jihulab.com/777ok/fronted-old:latest

# 4. 启动容器（内部网络模式）
docker run -d \
  --name fronted-old-app \
  --restart unless-stopped \
  --network nginx_network \
  -e PORT=7079 \
  -e HOSTNAME="0.0.0.0" \
  registry.jihulab.com/777ok/fronted-old:latest

# 5. 验证部署
docker ps | grep fronted-old-app
docker logs fronted-old-app --tail 20
```

## 🔍 验证部署

### 1. 检查容器状态

```bash
# 查看容器运行状态
docker ps | grep fronted-old-app

# 应该看到（注意：没有端口映射）
# CONTAINER ID   IMAGE                                                    COMMAND              CREATED         STATUS                   PORTS     NAMES
# abc123def456   registry.jihulab.com/777ok/fronted-old:latest           "node server.js"     2 minutes ago   Up 2 minutes (healthy)             fronted-old-app
```

### 2. 检查网络连接

```bash
# 查看容器网络
docker inspect fronted-old-app | grep -A 10 Networks

# 应该看到 nginx_network
```

### 3. 测试连通性

```bash
# ✅ 从 nginx 容器访问（应该成功）
docker exec testnginx-proxy wget -O- http://fronted-old-app:7079 | head -20

# ❌ 从宿主机直接访问（应该失败，这是正确的）
curl http://localhost:7079
# 预期输出: Connection refused

# ✅ 通过 nginx 访问（应该成功）
curl http://fronted.ok777.io
```

### 4. 查看日志

```bash
# 实时查看日志
docker logs -f fronted-old-app

# 查看最近日志
docker logs fronted-old-app --tail 50
```

## 🔧 常见问题

### Q1: 外部无法访问前端服务

**A**: 这是正确的！前端服务不应该直接暴露。请通过 nginx 访问：

```bash
# ❌ 错误方式
curl http://72.62.67.170:7079

# ✅ 正确方式
curl http://fronted.ok777.io
```

### Q2: nginx 容器无法访问前端

**A**: 检查网络配置：

```bash
# 1. 确认两个容器在同一网络
docker network inspect nginx_network

# 2. 手动将前端容器加入网络（如果不在）
docker network connect nginx_network fronted-old-app

# 3. 重启 nginx 容器
docker restart testnginx-proxy
```

### Q3: 容器启动失败

**A**: 查看日志排查：

```bash
# 查看容器日志
docker logs fronted-old-app --tail 100

# 检查容器状态
docker ps -a | grep fronted-old-app

# 查看详细信息
docker inspect fronted-old-app
```

### Q4: 如何查看容器内部端口监听

**A**: 进入容器检查：

```bash
# 进入容器
docker exec -it fronted-old-app sh

# 检查端口监听
netstat -tuln | grep 7079
# 或
ss -tuln | grep 7079

# 测试内部访问
curl http://localhost:7079

# 退出容器
exit
```

## 🔄 更新部署

### 更新代码并重新部署

```bash
# 1. 修改代码并提交
git add .
git commit -m "更新前端功能"

# 2. 推送到对应分支
git push origin develop  # 测试环境
# 或
git push origin main     # 生产环境

# 3. GitLab CI 会自动构建并部署
```

### 手动更新

```bash
# 在服务器上执行
docker pull registry.jihulab.com/777ok/fronted-old:latest
docker stop fronted-old-app
docker rm fronted-old-app
docker run -d \
  --name fronted-old-app \
  --restart unless-stopped \
  --network nginx_network \
  -e PORT=7079 \
  -e HOSTNAME="0.0.0.0" \
  registry.jihulab.com/777ok/fronted-old:latest
```

## 📊 监控和维护

### 健康检查

容器内置健康检查，每 30 秒检查一次：

```bash
# 查看健康状态
docker ps | grep fronted-old-app

# 健康状态说明：
# - (healthy): 服务正常
# - (unhealthy): 服务异常
# - (health: starting): 正在启动
```

### 资源监控

```bash
# 查看容器资源使用
docker stats fronted-old-app

# 查看容器详细信息
docker inspect fronted-old-app
```

## 🔗 相关项目

- **Nginx 配置项目**: `/home/zheguo/projcet/testnginx`
- **后端项目**: testrust-app
- **管理端项目**: testpro-app

## 📝 环境变量

| 变量名     | 默认值     | 说明                       |
| ---------- | ---------- | -------------------------- |
| `PORT`     | 7079       | 应用监听端口               |
| `HOSTNAME` | 0.0.0.0    | 监听地址（必须是 0.0.0.0） |
| `NODE_ENV` | production | 运行环境                   |

## 🎯 最佳实践

1. **不要映射端口到宿主机**

   ```bash
   # ❌ 错误
   docker run -p 7079:7079 ...

   # ✅ 正确
   docker run --network nginx_network ...
   ```

2. **确保监听 0.0.0.0**

   ```dockerfile
   ENV HOSTNAME="0.0.0.0"  # 必须
   ```

3. **使用内部网络通信**

   ```nginx
   # nginx 配置中使用容器名
   proxy_pass http://fronted-old-app:7079;
   ```

4. **定期更新镜像**
   ```bash
   # 每次部署都拉取最新镜像
   docker pull registry.jihulab.com/777ok/fronted-old:latest
   ```

## 🆘 获取帮助

如果遇到问题：

1. 查看容器日志：`docker logs fronted-old-app`
2. 检查网络配置：`docker network inspect nginx_network`
3. 测试连通性：`docker exec testnginx-proxy wget -O- http://fronted-old-app:7079`
4. 查看 nginx 日志：`docker logs testnginx-proxy`
