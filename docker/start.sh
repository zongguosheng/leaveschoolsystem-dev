#!/bin/bash

echo "============================================"
echo " 离校管理系统 - Docker 启动脚本"
echo "============================================"
echo ""

# 检查 Docker 是否运行
if ! docker info > /dev/null 2>&1; then
    echo "[错误] Docker 未运行，请先启动 Docker"
    exit 1
fi

# 检查 .env 文件是否存在
if [ ! -f ../backend/.env ]; then
    echo "[提示] 未找到 .env 文件，正在从 .env.example 创建..."
    cp ../backend/.env.example ../backend/.env
    echo "[完成] .env 文件已创建，请根据需要修改配置"
    echo ""
fi

echo "[1/3] 正在启动 MySQL 和 Redis 服务..."
docker-compose up -d mysql redis

if [ $? -ne 0 ]; then
    echo "[错误] 启动失败"
    exit 1
fi

echo "[2/3] 等待服务就绪..."
sleep 5

echo "[3/3] 检查服务状态..."
docker-compose ps

echo ""
echo "============================================"
echo " 服务启动完成！"
echo "============================================"
echo ""
echo "MySQL:"
echo "  - 主机: localhost:3306"
echo "  - 数据库: leave_system"
echo "  - 用户名: root"
echo "  - 密码: leave123456"
echo ""
echo "Redis:"
echo "  - 主机: localhost:6379"
echo ""
echo "常用命令:"
echo "  - 查看日志: docker-compose logs -f"
echo "  - 停止服务: docker-compose down"
echo "  - 重启服务: docker-compose restart"
echo ""
