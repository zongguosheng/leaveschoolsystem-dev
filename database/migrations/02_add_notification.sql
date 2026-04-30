-- ============================================
-- 消息通知模块表结构
-- ============================================

-- 消息通知表
CREATE TABLE IF NOT EXISTS `sys_notification` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '接收用户ID',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型: SYSTEM/SMS/EMAIL/PUSH/INAPP',
  `title` VARCHAR(200) NOT NULL COMMENT '通知标题',
  `content` TEXT COMMENT '通知内容',
  `business_type` VARCHAR(50) COMMENT '业务类型: LEAVE_REMINDER/COMPLETION_CERT/CHECKOUT_DELAY/INFO_CONFIRM/FINANCE',
  `business_id` BIGINT UNSIGNED COMMENT '业务ID',
  `is_read` TINYINT DEFAULT 0 COMMENT '是否已读: 0-否 1-是',
  `send_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  `read_time` DATETIME COMMENT '读取时间',
  `extra_data` JSON DEFAULT NULL COMMENT '额外数据（JSON格式）',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除: 0-否 1-是',
  PRIMARY KEY (`id`),
  KEY `idx_user_read` (`user_id`, `is_read`),
  KEY `idx_business` (`business_type`, `business_id`),
  KEY `idx_send_time` (`send_time`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息通知表';

-- 用户通知偏好表
CREATE TABLE IF NOT EXISTS `user_notification_preference` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型: SYSTEM/SMS/EMAIL/PUSH',
  `is_enabled` TINYINT DEFAULT 1 COMMENT '是否启用: 0-否 1-是',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_type` (`user_id`, `type`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户通知偏好表';

-- 通知模板表
CREATE TABLE IF NOT EXISTS `sys_notification_template` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `code` VARCHAR(50) NOT NULL COMMENT '模板编码',
  `name` VARCHAR(100) NOT NULL COMMENT '模板名称',
  `business_type` VARCHAR(50) NOT NULL COMMENT '业务类型',
  `title_template` VARCHAR(500) NOT NULL COMMENT '标题模板',
  `content_template` TEXT NOT NULL COMMENT '内容模板',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型',
  `is_enabled` TINYINT DEFAULT 1 COMMENT '是否启用: 0-否 1-是',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`),
  KEY `idx_business_type` (`business_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知模板表';

-- 插入默认通知模板
INSERT INTO `sys_notification_template` (`code`, `name`, `business_type`, `title_template`, `content_template`, `type`) VALUES
('LEAVE_MODULE_COMPLETE', '环节完成通知', 'LEAVE_REMINDER', '【离校通知】{{moduleName}}已完成', '您好，您的{{moduleName}}已办理完成。请继续完成其他离校环节。', 'INAPP'),
('COMPLETION_CERT_GENERATED', '办结单生成通知', 'COMPLETION_CERT', '【离校通知】您的离校办结单已生成', '恭喜！您的离校办结单已生成。您可以在APP中查看并下载。', 'INAPP'),
('CHECKOUT_DELAY_MARKED', '延迟离校标记通知', 'CHECKOUT_DELAY', '【退寝通知】延迟离校申请已记录', '您的延迟离校申请已记录，请按规定时间办理退寝手续。', 'INAPP'),
('FINANCE_UNPAID_REMINDER', '财务欠费提醒', 'FINANCE', '【财务提醒】您有待缴费用', '您好，您有待缴费用{{amount}}元，请及时缴纳。', 'INAPP'),
('DEADLINE_REMINDER', '截止日提醒', 'LEAVE_REMINDER', '【离校提醒】{{moduleName}}即将截止', '您好，{{moduleName}}将于{{deadline}}截止，请尽快办理。', 'INAPP');

-- 通知发送记录表（用于批量发送追踪）
CREATE TABLE IF NOT EXISTS `notification_send_log` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `batch_id` BIGINT UNSIGNED COMMENT '批次ID',
  `template_id` BIGINT UNSIGNED COMMENT '模板ID',
  `total_count` INT DEFAULT 0 COMMENT '总发送数',
  `success_count` INT DEFAULT 0 COMMENT '成功数',
  `fail_count` INT DEFAULT 0 COMMENT '失败数',
  `send_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  `status` TINYINT DEFAULT 0 COMMENT '状态: 0-发送中 1-完成 2-失败',
  `error_msg` TEXT COMMENT '错误信息',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_batch_id` (`batch_id`),
  KEY `idx_send_time` (`send_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知发送记录表';
