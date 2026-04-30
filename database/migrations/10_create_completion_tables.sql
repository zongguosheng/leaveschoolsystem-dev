-- 离校办结单模块数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 学生离校办结单管理

-- 1. 办结单模板配置表
CREATE TABLE IF NOT EXISTS completion_template (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `name` VARCHAR(100) NOT NULL COMMENT '模板名称',
  `content` TEXT COMMENT '模板内容（HTML或Markdown）',
  `header` TEXT COMMENT '页眉内容',
  `footer` TEXT COMMENT '页脚内容',
  `seal_url` VARCHAR(500) COMMENT '电子公章图片URL',
  `is_default` TINYINT DEFAULT 0 COMMENT '是否为默认模板',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_is_default` (`is_default`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='办结单模板配置表';

-- 2. 学生办结单记录表
CREATE TABLE IF NOT EXISTS student_completion (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `completion_no` VARCHAR(50) NOT NULL COMMENT '办结单编号',
  `template_id` BIGINT UNSIGNED COMMENT '使用的模板ID',
  `status` TINYINT DEFAULT 0 COMMENT '状态：0未生成 1已生成 2已确认 3已打印',
  `completion_data` JSON COMMENT '办结单数据（各节点完成情况）',
  `pdf_url` VARCHAR(500) COMMENT 'PDF文件URL',
  `completed_at` DATETIME COMMENT '完成时间',
  `confirmed_at` DATETIME COMMENT '确认时间',
  `printed_at` DATETIME COMMENT '打印时间',
  `remark` TEXT COMMENT '备注',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_completion_no` (`completion_no`),
  UNIQUE KEY `uk_batch_student` (`batch_id`, `student_id`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_completed_at` (`completed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生办结单记录表';

-- 3. 办结单生成日志表
CREATE TABLE IF NOT EXISTS completion_log (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `completion_id` BIGINT UNSIGNED NOT NULL COMMENT '办结单ID',
  `action` VARCHAR(50) NOT NULL COMMENT '操作：generate生成/confirm确认/print打印',
  `operator` VARCHAR(100) COMMENT '操作人',
  `ip_address` VARCHAR(50) COMMENT 'IP地址',
  `remark` TEXT COMMENT '备注',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  INDEX `idx_completion_id` (`completion_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='办结单生成日志表';

-- 插入默认模板
INSERT INTO completion_template (batch_id, name, content, header, footer, is_default, status) VALUES
(1, '默认办结单模板',
 '<h1 style="text-align: center;">离校办结单</h1>
  <p>兹证明 <strong>{{studentName}}</strong>（学号：{{studentNo}}）已完成所有离校手续。</p>
  <h3>办理情况：</h3>
  <ul>
    <li>信息确认：{{infoConfirmStatus}}</li>
    <li>财务清算：{{financeStatus}}</li>
    <li>图书馆：{{libraryStatus}}</li>
    <li>退寝办理：{{dormitoryStatus}}</li>
  </ul>
  <p>特此证明。</p>',
 '<div style="text-align: center; font-size: 12px;">XX大学 离校管理系统</div>',
 '<div style="text-align: center; font-size: 12px;">本证明仅限本次离校使用</div>',
 1, 1);
