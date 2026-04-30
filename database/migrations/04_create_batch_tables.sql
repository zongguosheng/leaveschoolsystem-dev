-- 批次管理数据库表结构
-- 创建时间: 2026-04-17
-- 说明: 离校批次管理核心表

-- 1. 离校批次表
CREATE TABLE IF NOT EXISTS leave_batch (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL COMMENT '批次名称（如：2026届春季毕业）',
  `start_date` DATE NOT NULL COMMENT '批次开始日期',
  `end_date` DATE NOT NULL COMMENT '批次结束日期',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0未开始 1进行中 2已结束 3已归档',
  `student_types` VARCHAR(100) DEFAULT 'undergraduate' COMMENT '适用学生类型，逗号分隔：undergraduate/postgraduate',
  `description` TEXT COMMENT '批次说明',
  `student_count` INT UNSIGNED DEFAULT 0 COMMENT '学生总数（冗余统计）',
  `completed_count` INT UNSIGNED DEFAULT 0 COMMENT '已完成学生数（冗余统计）',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除：0否 1是',
  INDEX `idx_status` (`status`),
  INDEX `idx_start_date` (`start_date`),
  INDEX `idx_deleted` (`deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='离校批次表';

-- 2. 批次与学生关联表
CREATE TABLE IF NOT EXISTS batch_student (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `student_no` VARCHAR(50) NOT NULL COMMENT '学号（冗余，方便查询）',
  `student_name` VARCHAR(100) COMMENT '学生姓名（冗余）',
  `student_type` VARCHAR(50) DEFAULT 'undergraduate' COMMENT '学生类型',
  `department` VARCHAR(100) COMMENT '学院',
  `major` VARCHAR(100) COMMENT '专业',
  `class_name` VARCHAR(100) COMMENT '班级',
  `status` TINYINT DEFAULT 0 COMMENT '学生状态：0未开始 1进行中 2已完成',
  `progress` INT DEFAULT 0 COMMENT '完成进度百分比（0-100）',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_batch_student` (`batch_id`, `student_id`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_student_no` (`student_no`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='批次学生关联表';

-- 插入示例数据
INSERT INTO leave_batch (name, start_date, end_date, status, student_types, description, student_count, completed_count) VALUES
('2026届春季毕业', '2026-01-01', '2026-06-30', 1, 'undergraduate,postgraduate', '2026年春季毕业批次', 3500, 0),
('2026届夏季毕业', '2026-06-01', '2026-08-31', 0, 'undergraduate', '2026年夏季毕业批次', 2800, 0),
('2025届冬季毕业', '2025-09-01', '2025-12-31', 3, 'undergraduate,postgraduate', '2025年冬季毕业批次（已归档）', 1500, 1480);
