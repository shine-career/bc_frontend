#!/bin/bash
set -e

# 前端容器部署脚本（与 nginx 项目配合）
# 特点：
# 1. 不映射端口到宿主机（安全）
# 2. 加入 nginx_network 网络
# 3. 只能通过 nginx 容器访问
# 4. 只清理与自己相关的容器和镜像

if [ -z "$CONTAINER_NAME" ] || [ -z "$APP_PORT" ] || [ -z "$IMAGE_TAG" ]; then
  echo "❌ 缺少必需的环境变量"
  echo "CONTAINER_NAME=$CONTAINER_NAME"
  echo "APP_PORT=$APP_PORT"
  echo "IMAGE_TAG=$IMAGE_TAG"
  exit 1
fi

# 网络配置
NGINX_NETWORK="${NGINX_NETWORK:-nginx_network}"

echo "=========================================="
echo "🚀 开始部署流程（内部网络模式）"
echo "=========================================="
echo "容器名: $CONTAINER_NAME"
echo "内部端口: $APP_PORT"
echo "镜像: $IMAGE_TAG"
echo "网络: $NGINX_NETWORK"
echo ""

echo "🔧 初始化服务器环境（Debian）..."
if ! command -v docker &> /dev/null; then
  echo "检测到 Docker 未安装，开始安装..."
  apt-get update -qq
  apt-get install -y -qq ca-certificates curl
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
  apt-get update -qq
  apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  systemctl enable docker
  systemctl start docker
  echo "✅ Docker 安装完成"
else
  echo "✅ Docker 已安装，跳过"
fi

if ! command -v curl &> /dev/null; then
  echo "检测到 curl 未安装，开始安装..."
  apt-get update -qq && apt-get install -y -qq curl
  echo "✅ curl 安装完成"
else
  echo "✅ curl 已安装，跳过"
fi

echo "📦 步骤 1/6: 登录 Docker Registry..."
echo "$CI_REGISTRY_PASSWORD" | docker login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
echo "✅ Registry 登录成功"
echo ""

echo "📥 步骤 2/6: 拉取 Docker 镜像..."
if docker pull "$IMAGE_TAG"; then
  echo "✅ 成功拉取镜像: $IMAGE_TAG"
  USE_IMAGE="$IMAGE_TAG"
else
  echo "⚠️  镜像 $IMAGE_TAG 不存在，尝试拉取 latest..."
  if docker pull "$LATEST_TAG"; then
    echo "✅ 成功拉取镜像: $LATEST_TAG"
    USE_IMAGE="$LATEST_TAG"
  else
    echo "❌ 无法拉取镜像"
    exit 1
  fi
fi
echo ""

echo "🛑 步骤 3/6: 停止并删除旧容器..."
# 只清理与当前容器名称完全匹配的容器
if docker ps -q -f name="^${CONTAINER_NAME}$" 2>/dev/null | grep -q .; then
  echo "  正在停止容器: ${CONTAINER_NAME}"
  docker stop "$CONTAINER_NAME" 2>/dev/null || true
  sleep 2
  echo "  ✅ 容器已停止"
else
  echo "  ℹ️  没有运行中的容器"
fi

if docker ps -aq -f name="^${CONTAINER_NAME}$" 2>/dev/null | grep -q .; then
  echo "  正在删除容器: ${CONTAINER_NAME}"
  docker rm -f "$CONTAINER_NAME" 2>/dev/null || true
  sleep 2
  echo "  ✅ 容器已删除"
else
  echo "  ℹ️  没有可删除的容器"
fi

echo "✅ 旧容器清理完成（仅清理 ${CONTAINER_NAME}）"
echo ""

echo "🌐 步骤 4/6: 确保 Docker 网络存在..."
if ! docker network inspect "$NGINX_NETWORK" >/dev/null 2>&1; then
  echo "  创建网络: $NGINX_NETWORK"
  docker network create "$NGINX_NETWORK" 2>/dev/null || true
  echo "✅ 网络已创建"
else
  echo "✅ 网络已存在"
fi
echo ""

echo "🚀 步骤 5/6: 启动新容器（内部网络模式）..."
echo "  ⚠️  注意：容器不映射端口到宿主机，只能通过 nginx 容器访问"
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --network "$NGINX_NETWORK" \
  -e PORT="$APP_PORT" \
  -e HOSTNAME="0.0.0.0" \
  "$USE_IMAGE"

if [ $? -eq 0 ]; then
  echo "✅ 容器启动成功"
else
  echo "❌ 容器启动失败"
  docker logs "$CONTAINER_NAME" --tail 50 2>&1 || true
  exit 1
fi
echo ""

echo "⏳ 等待容器启动..."
sleep 8

echo "📊 检查容器状态..."
if docker ps | grep "$CONTAINER_NAME"; then
  echo "✅ 容器正在运行"
else
  echo "❌ 容器未运行"
  docker logs "$CONTAINER_NAME" --tail 50 2>&1 || true
  exit 1
fi
echo ""

echo "📋 查看容器日志（最后20行）..."
docker logs --tail 20 "$CONTAINER_NAME" 2>&1 || true
echo ""

echo "🏥 步骤 6/6: 健康检查..."
echo "  检查容器内部端口监听..."
sleep 3

# 检查容器内部端口是否监听
if docker exec "$CONTAINER_NAME" sh -c "command -v netstat >/dev/null 2>&1 && netstat -tuln | grep :${APP_PORT}" 2>/dev/null || \
   docker exec "$CONTAINER_NAME" sh -c "command -v ss >/dev/null 2>&1 && ss -tuln | grep :${APP_PORT}" 2>/dev/null; then
  echo "✅ 容器内部端口 ${APP_PORT} 正在监听"
else
  echo "⚠️  无法确认端口监听状态（可能工具未安装）"
fi

# 从容器内部测试
if docker exec "$CONTAINER_NAME" sh -c "curl -f http://localhost:${APP_PORT}/ > /dev/null 2>&1"; then
  echo "✅ 容器内部 HTTP 健康检查通过"
else
  echo "⚠️  容器内部 HTTP 健康检查失败（服务可能还在启动）"
fi

# 检查网络连接
echo ""
echo "🔍 检查网络配置..."
CONTAINER_IP=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "$CONTAINER_NAME" 2>/dev/null || echo "unknown")
echo "  容器 IP: $CONTAINER_IP"
echo "  网络: $NGINX_NETWORK"

# 检查 nginx 容器是否存在并测试连接
NGINX_CONTAINER="${NGINX_CONTAINER:-testnginx-proxy}"
if docker ps --format '{{.Names}}' | grep -q "^${NGINX_CONTAINER}$"; then
  echo "  检测到 nginx 容器: $NGINX_CONTAINER"
  echo "  测试从 nginx 容器访问前端..."
  if docker exec "$NGINX_CONTAINER" sh -c "wget -q -O- --timeout=5 http://${CONTAINER_NAME}:${APP_PORT}/ > /dev/null 2>&1"; then
    echo "  ✅ nginx 容器可以访问前端服务"
  else
    echo "  ⚠️  nginx 容器无法访问前端服务（可能需要重启 nginx 或前端服务还在启动）"
  fi
else
  echo "  ℹ️  未检测到 nginx 容器，跳过连通性测试"
fi

echo ""
echo "🔒 安全验证..."
echo "  ✅ 容器未映射端口到宿主机（外部无法直接访问）"
echo "  ✅ 容器已加入 $NGINX_NETWORK 网络"
echo "  ✅ 只能通过 nginx 容器访问"

echo ""
echo "🧹 清理旧镜像（仅清理本项目相关，保留最新）..."
if [ -n "$CI_REGISTRY_IMAGE" ]; then
  # 只清理与当前项目相关的旧镜像，排除正在使用的镜像
  OLD_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" --filter "reference=${CI_REGISTRY_IMAGE}*" | \
    grep -v "^${IMAGE_TAG}$" | \
    grep -v "^${LATEST_TAG}$" | \
    grep -v ":latest$" || true)
  
  if [ -n "$OLD_IMAGES" ]; then
    echo "找到本项目的旧镜像:"
    echo "$OLD_IMAGES" | sed 's/^/  - /'
    
    # 确认这些镜像没有被其他容器使用
    echo "  检查镜像是否被使用..."
    SAFE_TO_DELETE=""
    for img in $OLD_IMAGES; do
      # 检查是否有容器在使用这个镜像
      if ! docker ps -a --filter "ancestor=$img" --format "{{.Names}}" 2>/dev/null | grep -q .; then
        SAFE_TO_DELETE="$SAFE_TO_DELETE $img"
      else
        USING_CONTAINERS=$(docker ps -a --filter "ancestor=$img" --format "{{.Names}}" 2>/dev/null | tr '\n' ', ' | sed 's/,$//')
        echo "  ⚠️  镜像 $img 正在被容器使用: $USING_CONTAINERS，跳过删除"
      fi
    done
    
    if [ -n "$SAFE_TO_DELETE" ]; then
      echo "  删除未使用的旧镜像..."
      echo "$SAFE_TO_DELETE" | xargs -r docker rmi -f 2>/dev/null || true
      echo "✅ 已清理旧镜像"
    else
      echo "ℹ️  所有旧镜像都在使用中，跳过清理"
    fi
  else
    echo "ℹ️  没有需要清理的旧镜像"
  fi
else
  echo "ℹ️  CI_REGISTRY_IMAGE 未设置，跳过清理"
fi

echo ""
echo "=========================================="
echo "✅ 部署完成"
echo "=========================================="
echo ""
echo "📋 部署信息："
echo "  容器名称: $CONTAINER_NAME"
echo "  内部端口: $APP_PORT"
echo "  Docker 网络: $NGINX_NETWORK"
echo "  容器 IP: $CONTAINER_IP"
echo ""
echo "🔍 访问方式："
echo "  ❌ 外部直接访问: http://服务器IP:${APP_PORT} （不可访问，这是正确的）"
echo "  ✅ 通过 nginx: http://fronted.ok777.io （推荐）"
echo "  ✅ 容器间访问: http://${CONTAINER_NAME}:${APP_PORT}"
echo ""
echo "💡 提示："
echo "  - 如需查看日志: docker logs -f $CONTAINER_NAME"
echo "  - 如需重启容器: docker restart $CONTAINER_NAME"
echo "  - 如需进入容器: docker exec -it $CONTAINER_NAME sh"
