-- 学生信息确认模块数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 学生基础信息确认功能

-- 扩展 batch_student 表，添加确认相关字段
ALTER TABLE batch_student
ADD COLUMN `info_confirm_status` TINYINT DEFAULT 0 COMMENT '信息确认状态：0未确认 1已确认 2有异议',
ADD COLUMN `info_confirm_time` DATETIME COMMENT '信息确认时间',
ADD COLUMN `info_confirm_remark` TEXT COMMENT '信息确认备注/异议内容',
ADD COLUMN `phone` VARCHAR(20) COMMENT '手机号码',
ADD COLUMN `email` VARCHAR(100) COMMENT '邮箱',
ADD COLUMN `id_card` VARCHAR(18) COMMENT '身份证号',
ADD INDEX `idx_info_confirm_status` (`info_confirm_status`);

-- 学生信息确认历史记录表
CREATE TABLE IF NOT EXISTS student_info_confirm_log (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `action` VARCHAR(50) NOT NULL COMMENT '操作：confirm确认/feedback反馈',
  `before_data` JSON COMMENT '修改前数据',
  `after_data` JSON COMMENT '修改后数据',
  `remark` TEXT COMMENT '备注',
  `create_user` BIGINT COMMENT '操作人',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生信息确认记录表';
