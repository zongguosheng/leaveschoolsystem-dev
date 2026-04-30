# Docker 环境配置说明

## 快速开始

### Windows 用户

双击运行 `start.bat`，脚本会自动：
1. 检查 Docker 是否运行
2. 创建 `.env` 文件（如果不存在）
3. 启动 MySQL 和 Redis 服务
4. 显示服务状态

### Linux/Mac 用户

```bash
cd docker
chmod +x start.sh
./start.sh
```

## 手动启动

```bash
cd docker

# 启动所有服务
docker-compose up -d

# 仅启动数据库
docker-compose up -d mysql redis

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 停止并删除数据（谨慎使用）
docker-compose down -v
```

## 服务信息

| 服务 | 地址 | 用户名/密码 | 说明 |
|------|------|-------------|------|
| MySQL | localhost:3306 | root / leave123456 | 主数据库 |
| Redis | localhost:6379 | 无密码 | 缓存服务 |
| Backend | localhost:3000 | - | API 服务（可选） |

## 数据库初始化

MySQL 容器启动时会自动执行：
1. `database/init.sql` - 创建基础表结构
2. `database/migrations/02_add_notification.sql` - 创建消息通知表

## 环境变量配置

复制 `backend/.env.example` 到 `backend/.env`，根据需要修改：

```env
DB_HOST=localhost      # Docker 启动用 localhost，容器内用 mysql
DB_PORT=3306
DB_NAME=leave_system
DB_USER=root
DB_PASSWORD=leave123456

REDIS_HOST=localhost   # Docker 启动用 localhost，容器内用 redis
REDIS_PORT=6379
```

## 常见问题

### 1. 端口被占用

如果 3306 或 6379 端口被占用，修改 `docker-compose.yml`：

```yaml
ports:
  - "3307:3306"  # 使用 3307 端口
```

同时修改 `.env` 文件中的 `DB_PORT=3307`

### 2. 数据库连接失败

确保：
1. Docker 容器正在运行：`docker-compose ps`
2. 环境变量配置正确
3. 等待数据库完全启动（约 10-20 秒）

### 3. 数据持久化

数据存储在 Docker Volume 中：
- `mysql_data` - MySQL 数据
- `redis_data` - Redis 数据

删除容器不会丢失数据，除非使用 `docker-compose down -v`

## 测试数据库连接

启动服务后，运行测试：

```bash
cd backend
npm test
```

如果测试通过，说明数据库连接正常。
