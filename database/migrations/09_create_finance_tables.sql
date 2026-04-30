-- 财务清算模块数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 学生财务缴费管理

-- 1. 缴费项目配置表
CREATE TABLE IF NOT EXISTS finance_item (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `code` VARCHAR(50) NOT NULL COMMENT '项目代码',
  `name` VARCHAR(100) NOT NULL COMMENT '项目名称',
  `description` VARCHAR(500) COMMENT '项目说明',
  `is_required` TINYINT DEFAULT 1 COMMENT '是否必须：0可选 1必须',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_batch_code` (`batch_id`, `code`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='缴费项目配置表';

-- 2. 学生财务记录表
CREATE TABLE IF NOT EXISTS student_finance (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `item_id` BIGINT UNSIGNED NOT NULL COMMENT '缴费项目ID',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '金额',
  `paid_amount` DECIMAL(10, 2) DEFAULT 0 COMMENT '已缴金额',
  `status` TINYINT DEFAULT 0 COMMENT '状态：0未缴 1部分缴 2已缴清 3已免除',
  `pay_time` DATETIME COMMENT '缴费时间',
  `pay_method` VARCHAR(50) COMMENT '缴费方式',
  `pay_order_no` VARCHAR(100) COMMENT '缴费订单号',
  `remark` TEXT COMMENT '备注',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_student_item` (`batch_id`, `student_id`, `item_id`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`item_id`) REFERENCES finance_item(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生财务记录表';

-- 3. 缴费记录日志表
CREATE TABLE IF NOT EXISTS finance_payment_log (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `item_id` BIGINT UNSIGNED NOT NULL COMMENT '缴费项目ID',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '缴费金额',
  `pay_method` VARCHAR(50) COMMENT '缴费方式',
  `pay_order_no` VARCHAR(100) COMMENT '缴费订单号',
  `operator` VARCHAR(100) COMMENT '操作人',
  `remark` TEXT COMMENT '备注',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_item_id` (`item_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='缴费记录日志表';

-- 插入示例缴费项目
INSERT INTO finance_item (batch_id, code, name, description, is_required, status, sort_order) VALUES
(1, 'tuition', '学费', '学年学费', 1, 1, 1),
(1, 'accommodation', '住宿费', '宿舍住宿费', 1, 1, 2),
(1, 'library', '图书赔偿', '图书遗失或损坏赔偿', 0, 1, 3),
(1, 'network', '网络费', '校园网络费用', 0, 1, 4),
(1, 'other', '其他费用', '其他杂费', 0, 1, 5);
