

---

## 小助手表

### 31. 小助手配置表 (chatbot_configs)

```sql
CREATE TABLE `chatbot_configs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `name` VARCHAR(50) NOT NULL COMMENT '小助手名称',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `welcome_message` VARCHAR(500) DEFAULT '您好！我是离校小助手，有什么可以帮助您的吗？' COMMENT '欢迎语',
  `is_ai_enabled` TINYINT DEFAULT 0 COMMENT '是否启用AI: 0-否 1-是',
  `ai_config` TEXT DEFAULT NULL COMMENT 'AI配置: JSON',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_batch_id` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手配置表';
```

### 32. 小助手分类表 (chatbot_categories)

```sql
CREATE TABLE `chatbot_categories` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `icon` VARCHAR(50) DEFAULT NULL COMMENT '图标',
  `order_num` INT DEFAULT 0 COMMENT '排序号',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  INDEX `idx_batch_id` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手分类表';
```

### 33. 小助手知识库表 (chatbot_knowledges)

```sql
CREATE TABLE `chatbot_knowledges` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '知识ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `category_id` BIGINT DEFAULT NULL COMMENT '分类ID',
  `title` VARCHAR(200) NOT NULL COMMENT '标题',
  `content` TEXT NOT NULL COMMENT '内容',
  `keywords` VARCHAR(500) DEFAULT NULL COMMENT '关键词: JSON数组',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `order_num` INT DEFAULT 0 COMMENT '排序号',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者ID',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_category_id` (`category_id`),
  FULLTEXT KEY `ft_title_content` (`title`, `content`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手知识库表';
```

### 34. 小助手FAQ表 (chatbot_faqs)

```sql
CREATE TABLE `chatbot_faqs` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT 'FAQ ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `question` VARCHAR(500) NOT NULL COMMENT '问题',
  `answer` TEXT NOT NULL COMMENT '答案',
  `order_num` INT DEFAULT 0 COMMENT '排序号',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  INDEX `idx_batch_id` (`batch_id`),
  FULLTEXT KEY `ft_question` (`question`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手FAQ表';
```

### 35. 小助手快捷问题表 (chatbot_quick_questions)

```sql
CREATE TABLE `chatbot_quick_questions` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `question` VARCHAR(200) NOT NULL COMMENT '问题',
  `response` TEXT DEFAULT NULL COMMENT '预设回复',
  `action` VARCHAR(100) DEFAULT NULL COMMENT '动作: 如 navigate:/my-process',
  `order_num` INT DEFAULT 0 COMMENT '排序号',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0-禁用 1-启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX `idx_batch_id` (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手快捷问题表';
```

---

## 索引设计

### 核心索引汇总

| 表名 | 索引名 | 字段 | 类型 | 说明 |
|-----|-------|------|-----|------|
| batches | idx_status | status | 普通索引 | 按状态筛选 |
| batches | idx_time | start_time, end_time | 普通索引 | 按时间筛选 |
| students | uk_student_no | student_no | 唯一索引 | 学号唯一 |
| students | idx_department | department | 普通索引 | 按院系筛选 |
| batch_students | uk_batch_student | batch_id, student_id | 唯一索引 | 批次学生唯一 |
| process_configs | idx_batch_type | batch_id, student_type | 普通索引 | 批次+学生类型 |
| process_nodes | idx_group_order | group_id, order_num | 普通索引 | 分组内排序 |
| student_process_status | uk_student_node | student_id, batch_id, node_id | 唯一索引 | 学生节点状态唯一 |
| student_process_status | idx_student_batch | student_id, batch_id | 普通索引 | 按学生批次查询 |
| finance_items | idx_batch_code | batch_id, item_code | 普通索引 | 批次+项目编码 |
| student_finances | uk_student_item | student_id, batch_id, item_id | 唯一索引 | 学生项目唯一 |
| completions | uk_student_batch | student_id, batch_id | 唯一索引 | 学生批次唯一 |
| sys_users | uk_username | username | 唯一索引 | 用户名唯一 |
| sys_roles | uk_code | code | 唯一索引 | 角色编码唯一 |
| sys_menus | idx_parent_type | parent_id, menu_type | 普通索引 | 父菜单+类型 |

### 全文索引

| 表名 | 索引名 | 字段 | 说明 |
|-----|-------|------|------|
| chatbot_knowledges | ft_title_content | title, content | 知识库搜索 |
| chatbot_faqs | ft_question | question | FAQ搜索 |

---

## 外键关系

### 显式外键约束

```sql
-- 批次学生关联表
ALTER TABLE `batch_students` 
ADD CONSTRAINT `fk_bs_batch` FOREIGN KEY (`batch_id`) REFERENCES `batches` (`id`),
ADD CONSTRAINT `fk_bs_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`);

-- 流程分组表
ALTER TABLE `process_groups` 
ADD CONSTRAINT `fk_pg_config` FOREIGN KEY (`config_id`) REFERENCES `process_configs` (`id`);

-- 流程节点表
ALTER TABLE `process_nodes` 
ADD CONSTRAINT `fk_pn_group` FOREIGN KEY (`group_id`) REFERENCES `process_groups` (`id`);

-- 学生流程状态表
ALTER TABLE `student_process_status` 
ADD CONSTRAINT `fk_sps_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
ADD CONSTRAINT `fk_sps_batch` FOREIGN KEY (`batch_id`) REFERENCES `batches` (`id`);

-- 寝室表
ALTER TABLE `dormitories` 
ADD CONSTRAINT `fk_d_building` FOREIGN KEY (`building_id`) REFERENCES `buildings` (`id`);

-- 学生住宿表
ALTER TABLE `student_dormitories` 
ADD CONSTRAINT `fk_sd_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
ADD CONSTRAINT `fk_sd_dormitory` FOREIGN KEY (`dormitory_id`) REFERENCES `dormitories` (`id`);

-- 角色菜单关联表
ALTER TABLE `sys_role_menus` 
ADD CONSTRAINT `fk_rm_role` FOREIGN KEY (`role_id`) REFERENCES `sys_roles` (`id`),
ADD CONSTRAINT `fk_rm_menu` FOREIGN KEY (`menu_id`) REFERENCES `sys_menus` (`id`);

-- 用户角色关联表
ALTER TABLE `sys_user_roles` 
ADD CONSTRAINT `fk_ur_user` FOREIGN KEY (`user_id`) REFERENCES `sys_users` (`id`),
ADD CONSTRAINT `fk_ur_role` FOREIGN KEY (`role_id`) REFERENCES `sys_roles` (`id`);
```

---

## 数据初始化

### 初始化系统角色

```sql
INSERT INTO `sys_roles` (`code`, `name`, `description`, `data_scope`, `status`, `sort`) VALUES
('admin', '系统管理员', '拥有全部权限', 1, 1, 0),
('teacher', '教师', '普通教师角色', 4, 1, 1),
('dept_admin', '院系管理员', '管理本院系数据', 2, 1, 2),
('student', '学生', '学生角色', 4, 1, 3);
```

### 初始化系统配置

```sql
INSERT INTO `sys_configs` (`config_key`, `config_value`, `description`) VALUES
('system.name', '离校管理系统', '系统名称'),
('system.logo', '/logo.png', '系统Logo'),
('system.copyright', '离校管理系统 版权所有', '版权信息'),
('file.max_size', '10485760', '上传文件最大大小(字节)'),
('file.allowed_types', 'jpg,png,pdf,xlsx,docx', '允许上传的文件类型');
```

### 初始化流程节点类型

```sql
INSERT INTO `sys_configs` (`config_key`, `config_value`, `description`) VALUES
('process.node_types', '[
  {"code": "info_confirm", "name": "信息确认", "moduleType": "info", "required": true},
  {"code": "finance", "name": "财务清算", "moduleType": "finance", "required": true},
  {"code": "library", "name": "图书馆", "moduleType": "boolean", "required": true},
  {"code": "dorm_checkout", "name": "退寝办理", "moduleType": "checkout", "required": true},
  {"code": "certificate", "name": "证书领取", "moduleType": "certificate", "required": true},
  {"code": "final_exit", "name": "离校办结", "moduleType": "completion", "required": true}
]', '流程节点类型配置');
```

---

## 数据库迁移脚本模板

### 创建迁移脚本

```sql
-- =============================================
-- 批次: 001
-- 日期: 2024-01-15
-- 描述: 初始化数据库结构
-- =============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `leaveschool` 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

USE `leaveschool`;

-- 执行上述所有建表语句...

-- 记录迁移
INSERT INTO `migrations` (`batch`, `name`, `applied_at`) 
VALUES ('001', 'init_database', NOW());
```

### 迁移记录表

```sql
CREATE TABLE `migrations` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch` VARCHAR(20) NOT NULL COMMENT '批次号',
  `name` VARCHAR(100) NOT NULL COMMENT '迁移名称',
  `applied_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '执行时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据库迁移记录表';
```
