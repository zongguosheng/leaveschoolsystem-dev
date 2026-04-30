-- 12个是否环节模块数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 学生离校12个是否环节管理（是否欠费、是否还书等）

-- 1. 是否环节配置表
CREATE TABLE IF NOT EXISTS boolean_link_config (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `code` VARCHAR(50) NOT NULL COMMENT '环节代码',
  `name` VARCHAR(100) NOT NULL COMMENT '环节名称',
  `description` VARCHAR(500) COMMENT '环节说明',
  `link_type` TINYINT DEFAULT 1 COMMENT '环节类型：1系统判断 2人工审核',
  `data_source` VARCHAR(100) COMMENT '数据来源（系统判断时）',
  `is_required` TINYINT DEFAULT 1 COMMENT '是否必须：0可选 1必须',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_batch_code` (`batch_id`, `code`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='是否环节配置表';

-- 2. 学生环节状态表
CREATE TABLE IF NOT EXISTS student_boolean_status (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `link_id` BIGINT UNSIGNED NOT NULL COMMENT '环节配置ID',
  `status` TINYINT DEFAULT 0 COMMENT '状态：0未检查 1通过 2不通过 3待审核',
  `auto_result` TINYINT DEFAULT NULL COMMENT '系统判断结果：0否 1是',
  `audit_result` TINYINT DEFAULT NULL COMMENT '人工审核结果：0否 1是',
  `audit_time` DATETIME COMMENT '审核时间',
  `auditor` VARCHAR(100) COMMENT '审核人',
  `audit_remark` VARCHAR(500) COMMENT '审核备注',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_student_link` (`batch_id`, `student_id`, `link_id`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_link_id` (`link_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`link_id`) REFERENCES boolean_link_config(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生环节状态表';

-- 3. 审核日志表
CREATE TABLE IF NOT EXISTS boolean_audit_log (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `link_id` BIGINT UNSIGNED NOT NULL COMMENT '环节配置ID',
  `action` TINYINT NOT NULL COMMENT '操作：1通过 2驳回 3重置',
  `before_status` TINYINT COMMENT '操作前状态',
  `after_status` TINYINT COMMENT '操作后状态',
  `operator` VARCHAR(100) COMMENT '操作人',
  `remark` VARCHAR(500) COMMENT '备注',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_student_id` (`student_id`),
  INDEX `idx_link_id` (`link_id`),
  INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核日志表';

-- 插入默认12个是否环节配置
INSERT INTO boolean_link_config (batch_id, code, name, description, link_type, data_source, is_required, sort_order, status) VALUES
(1, 'is_clearance', '是否清关', '海关清关状态', 1, 'customs_system', 1, 1, 1),
(1, 'is_tuition_paid', '是否缴清学费', '学费缴纳状态', 1, 'finance_system', 1, 2, 1),
(1, 'is_accommodation_paid', '是否缴清住宿费', '住宿费缴纳状态', 1, 'finance_system', 1, 3, 1),
(1, 'is_library_clear', '是否归还图书', '图书馆还书状态', 1, 'library_system', 1, 4, 1),
(1, 'is_network_clear', '是否结清网费', '网络费用结算状态', 1, 'finance_system', 0, 5, 1),
(1, 'is_dormitory_checkout', '是否退宿', '宿舍退宿状态', 1, 'dormitory_system', 1, 6, 1),
(1, 'is_insurance_clear', '是否结清保险费', '保险费用结算状态', 1, 'finance_system', 0, 7, 1),
(1, 'is_medical_clear', '是否结清医疗费', '医疗费用结算状态', 1, 'finance_system', 0, 8, 1),
(1, 'is_scholarship_return', '是否退还奖学金', '奖学金退还状态（挂科情况）', 2, NULL, 0, 9, 1),
(1, 'is_loan_clear', '是否结清助学贷款', '助学贷款结算状态', 2, NULL, 0, 10, 1),
(1, 'is_discipline_clear', '是否无违纪处分', '违纪处分状态', 1, 'discipline_system', 1, 11, 1),
(1, 'is_certificate_ready', '是否证书已准备', '毕业证书准备状态', 2, NULL, 1, 12, 1);
