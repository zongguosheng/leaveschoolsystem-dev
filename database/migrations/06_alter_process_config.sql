-- 流程配置管理扩展
-- 创建时间: 2026-04-17
-- 说明: 添加流程草稿/发布状态和节点办理方式配置

-- 1. 扩展 process_config 表添加状态字段
ALTER TABLE process_config
ADD COLUMN `config_status` TINYINT NOT NULL DEFAULT 0 COMMENT '配置状态：0草稿 1已发布 2已归档',
ADD INDEX `idx_config_status` (`config_status`);

-- 2. 创建节点办理方式配置表
CREATE TABLE IF NOT EXISTS process_node_setting (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `node_code` VARCHAR(50) NOT NULL COMMENT '节点代码',
  `batch_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '批次ID，NULL表示通用配置',
  `handle_type` TINYINT NOT NULL DEFAULT 2 COMMENT '办理方式：1自动 2学生自办 3教师办理',
  `config_json` JSON DEFAULT NULL COMMENT '额外配置JSON',
  `description` TEXT COMMENT '说明',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_node_batch` (`node_code`, `batch_id`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_handle_type` (`handle_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='节点办理方式配置表';

-- 3. 插入默认节点配置
INSERT INTO process_node_setting (node_code, batch_id, handle_type, description) VALUES
('info_confirm', NULL, 2, '信息确认 - 学生自办'),
('doc_verify', NULL, 3, '资料核对 - 教师办理'),
('finance', NULL, 2, '财务清算 - 学生自办'),
('library', NULL, 2, '图书归还 - 学生自办'),
('dorm', NULL, 2, '宿舍清算 - 学生自办'),
('dorm_checkout', NULL, 2, '退寝申请 - 学生自办'),
('certificate', NULL, 3, '证书领取 - 教师办理'),
('final_exit', NULL, 3, '离校办结 - 教师办理');

-- 4. 更新现有流程配置状态
UPDATE process_config SET config_status = 1 WHERE status = 1;
