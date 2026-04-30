-- 流程引擎模块数据库迁移
-- 创建时间: 2026-04-20

-- 1. 流程配置表
CREATE TABLE IF NOT EXISTS process_config (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '配置ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `student_type` VARCHAR(50) NOT NULL COMMENT '学生类型',
  `name` VARCHAR(100) NOT NULL COMMENT '流程名称',
  `description` TEXT DEFAULT NULL COMMENT '流程描述',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY uk_batch_type (`batch_id`, `student_type`, `deleted`),
  KEY idx_batch_id (`batch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程配置表';

-- 2. 流程分组表
CREATE TABLE IF NOT EXISTS process_group (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '分组ID',
  `config_id` BIGINT NOT NULL COMMENT '配置ID',
  `name` VARCHAR(100) NOT NULL COMMENT '分组名称',
  `order_num` INT NOT NULL COMMENT '分组顺序',
  `description` TEXT DEFAULT NULL COMMENT '分组描述',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_config_order (`config_id`, `order_num`),
  KEY idx_config_id (`config_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程分组表';

-- 3. 流程节点表
CREATE TABLE IF NOT EXISTS process_node (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '节点ID',
  `group_id` BIGINT NOT NULL COMMENT '分组ID',
  `node_code` VARCHAR(50) NOT NULL COMMENT '节点代码',
  `name` VARCHAR(100) NOT NULL COMMENT '节点名称',
  `description` TEXT DEFAULT NULL COMMENT '节点描述',
  `icon` VARCHAR(100) DEFAULT NULL COMMENT '节点图标',
  `is_required` TINYINT DEFAULT 1 COMMENT '是否必需：0可选 1必需',
  `order_num` INT NOT NULL COMMENT '节点顺序',
  `module_type` VARCHAR(50) DEFAULT NULL COMMENT '模块类型',
  `module_config` JSON DEFAULT NULL COMMENT '模块配置',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_group_code (`group_id`, `node_code`),
  KEY idx_group_id (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程节点表';

-- 4. 学生流程状态表
CREATE TABLE IF NOT EXISTS student_process_status (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT 'ID',
  `student_id` BIGINT NOT NULL COMMENT '学生ID',
  `batch_id` BIGINT NOT NULL COMMENT '批次ID',
  `config_id` BIGINT NOT NULL COMMENT '配置ID',
  `node_id` BIGINT NOT NULL COMMENT '节点ID',
  `status` TINYINT DEFAULT 0 COMMENT '状态：0未开始 1进行中 2已完成 3已跳过',
  `remark` TEXT DEFAULT NULL COMMENT '备注',
  `started_at` DATETIME DEFAULT NULL COMMENT '开始时间',
  `completed_at` DATETIME DEFAULT NULL COMMENT '完成时间',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY uk_student_node (`student_id`, `node_id`, `deleted`),
  KEY idx_student_batch (`student_id`, `batch_id`),
  KEY idx_config_id (`config_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生流程状态表';

-- 插入默认流程配置示例数据
INSERT INTO process_config (id, batch_id, student_type, name, description, status, create_user) VALUES
(1, 1, 'undergraduate', '本科生离校流程', '标准本科生离校办理流程', 1, 1),
(2, 1, 'postgraduate', '研究生离校流程', '研究生离校办理流程', 1, 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 插入默认分组
INSERT INTO process_group (id, config_id, name, order_num, description) VALUES
(1, 1, '基础确认', 1, '基础信息确认'),
(2, 1, '部门清算', 2, '各部门费用及物品清算'),
(3, 1, '最终办理', 3, '离校最终手续'),
(4, 2, '基础确认', 1, '基础信息确认'),
(5, 2, '部门清算', 2, '各部门费用及物品清算'),
(6, 2, '最终办理', 3, '离校最终手续')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 插入默认节点
INSERT INTO process_node (id, group_id, node_code, name, description, icon, is_required, order_num, module_type) VALUES
-- 本科生流程 - 基础确认组
(1, 1, 'info_confirm', '信息确认', '确认个人基本信息', 'User', 1, 1, 'info'),
(2, 1, 'doc_verify', '资料核对', '核对离校所需资料', 'Document', 0, 2, 'boolean'),
-- 本科生流程 - 部门清算组
(3, 2, 'finance', '财务清算', '查询并结清所有费用', 'Money', 1, 1, 'finance'),
(4, 2, 'library', '图书馆', '归还图书并结清欠款', 'Reading', 1, 2, 'boolean'),
(5, 2, 'dorm_checkout', '退寝办理', '办理宿舍退宿手续', 'House', 1, 3, 'checkout'),
(6, 2, 'dorm', '宿舍清算', '结清宿舍相关费用', 'Money', 1, 4, 'boolean'),
-- 本科生流程 - 最终办理组
(7, 3, 'certificate', '证书领取', '领取毕业证书和学位证书', 'DocumentChecked', 1, 1, 'certificate'),
(8, 3, 'final_exit', '离校办结', '生成离校办结单', 'CircleCheck', 1, 2, 'completion'),
-- 研究生流程 - 基础确认组
(9, 4, 'info_confirm', '信息确认', '确认个人基本信息', 'User', 1, 1, 'info'),
-- 研究生流程 - 部门清算组
(10, 5, 'finance', '财务清算', '查询并结清所有费用', 'Money', 1, 1, 'finance'),
(11, 5, 'library', '图书馆', '归还图书并结清欠款', 'Reading', 1, 2, 'boolean'),
(12, 5, 'dorm_checkout', '退寝办理', '办理宿舍退宿手续', 'House', 1, 3, 'checkout'),
-- 研究生流程 - 最终办理组
(13, 6, 'certificate', '证书领取', '领取毕业证书和学位证书', 'DocumentChecked', 1, 1, 'certificate'),
(14, 6, 'final_exit', '离校办结', '生成离校办结单', 'CircleCheck', 1, 2, 'completion')
ON DUPLICATE KEY UPDATE name = VALUES(name);
