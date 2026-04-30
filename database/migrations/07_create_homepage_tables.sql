-- 离校首页配置数据库表结构
-- 创建时间: 2026-04-17
-- 说明: 学生端首页配置管理

-- 1. 首页配置表
CREATE TABLE IF NOT EXISTS homepage_config (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '关联批次ID',
  `title` VARCHAR(100) NOT NULL DEFAULT '离校服务' COMMENT '页面标题',
  `welcome` VARCHAR(500) DEFAULT '欢迎使用离校管理系统' COMMENT '欢迎语',
  `show_banner` TINYINT DEFAULT 1 COMMENT '是否显示轮播图：0否 1是',
  `show_progress` TINYINT DEFAULT 1 COMMENT '是否显示进度：0否 1是',
  `show_stats` TINYINT DEFAULT 1 COMMENT '是否显示统计：0否 1是',
  `is_default` TINYINT DEFAULT 0 COMMENT '是否为默认配置：0否 1是',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_is_default` (`is_default`),
  INDEX `idx_status` (`status`),
  INDEX `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页配置表';

-- 2. 首页服务入口表
CREATE TABLE IF NOT EXISTS homepage_service (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `config_id` BIGINT UNSIGNED NOT NULL COMMENT '配置ID',
  `name` VARCHAR(100) NOT NULL COMMENT '服务名称',
  `icon` VARCHAR(100) DEFAULT 'Document' COMMENT '图标名称',
  `description` VARCHAR(500) COMMENT '服务描述',
  `type` VARCHAR(20) DEFAULT 'internal' COMMENT '类型：internal内部 external外部',
  `link` VARCHAR(500) COMMENT '链接地址',
  `visible` TINYINT DEFAULT 1 COMMENT '是否显示：0否 1是',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_config_id` (`config_id`),
  INDEX `idx_visible` (`visible`),
  INDEX `idx_sort_order` (`sort_order`),
  FOREIGN KEY (`config_id`) REFERENCES homepage_config(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页服务入口表';

-- 3. 首页公告表
CREATE TABLE IF NOT EXISTS homepage_announcement (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `config_id` BIGINT UNSIGNED NOT NULL COMMENT '配置ID',
  `title` VARCHAR(200) NOT NULL COMMENT '公告标题',
  `content` TEXT COMMENT '公告内容',
  `position` VARCHAR(50) DEFAULT 'top' COMMENT '显示位置：top顶部 banner轮播 popup弹窗',
  `start_time` DATETIME COMMENT '开始时间',
  `end_time` DATETIME COMMENT '结束时间',
  `is_active` TINYINT DEFAULT 1 COMMENT '是否生效：0否 1是',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_config_id` (`config_id`),
  INDEX `idx_position` (`position`),
  INDEX `idx_is_active` (`is_active`),
  INDEX `idx_time_range` (`start_time`, `end_time`),
  FOREIGN KEY (`config_id`) REFERENCES homepage_config(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页公告表';

-- 插入默认配置
INSERT INTO homepage_config (batch_id, title, welcome, show_banner, show_progress, show_stats, is_default, status) VALUES
(1, '离校服务', '欢迎使用离校管理系统，请按需办理相关业务', 1, 1, 1, 1, 1);

-- 插入默认服务入口（假设配置ID为1）
INSERT INTO homepage_service (config_id, name, icon, description, type, link, visible, sort_order) VALUES
(1, '信息确认', 'User', '确认个人基础信息', 'internal', '/student/info-confirm', 1, 1),
(1, '流程办理', 'List', '办理离校各业务环节', 'internal', '/student/process', 1, 2),
(1, '财务缴费', 'Money', '查询和缴纳各类费用', 'internal', '/student/finance', 1, 3),
(1, '退寝办理', 'House', '办理宿舍退宿手续', 'internal', '/student/checkout', 1, 4),
(1, '办结单', 'DocumentChecked', '查看电子办结凭证', 'internal', '/student/completion', 1, 5),
(1, '离校小助手', 'ChatDotRound', '智能问答解疑', 'internal', '/student/chatbot', 1, 6);

-- 插入默认公告
INSERT INTO homepage_announcement (config_id, title, content, position, is_active, sort_order) VALUES
(1, '2026届毕业生离校通知', '请各位毕业生于6月30日前完成所有离校手续办理', 'top', 1, 1);
