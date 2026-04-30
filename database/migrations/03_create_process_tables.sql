-- 流程引擎数据库表结构
-- 创建时间: 2026-04-16
-- 说明: 离校管理系统流程引擎核心表

-- 1. 流程配置表
CREATE TABLE IF NOT EXISTS process_config (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  batch_id BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  student_type VARCHAR(50) NOT NULL DEFAULT 'undergraduate' COMMENT '学生类型：undergraduate/postgraduate',
  name VARCHAR(100) NOT NULL COMMENT '流程名称',
  description TEXT COMMENT '流程描述',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0禁用 1启用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  UNIQUE KEY uk_batch_type (batch_id, student_type, deleted),
  INDEX idx_batch_id (batch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程配置表';

-- 2. 流程分组表
CREATE TABLE IF NOT EXISTS process_group (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  config_id BIGINT UNSIGNED NOT NULL COMMENT '流程配置ID',
  name VARCHAR(100) NOT NULL COMMENT '分组名称',
  `order` INT NOT NULL DEFAULT 0 COMMENT '分组顺序',
  description TEXT COMMENT '分组描述',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  INDEX idx_config_id (config_id),
  INDEX idx_order (`order`),
  FOREIGN KEY (config_id) REFERENCES process_config(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程分组表';

-- 3. 流程节点表
CREATE TABLE IF NOT EXISTS process_node (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  group_id BIGINT UNSIGNED NOT NULL COMMENT '分组ID',
  node_code VARCHAR(50) NOT NULL COMMENT '节点代码：info_confirm/finance/library等',
  name VARCHAR(100) NOT NULL COMMENT '节点名称',
  description TEXT COMMENT '节点描述',
  is_required TINYINT NOT NULL DEFAULT 1 COMMENT '是否必须：0可选 1必须',
  icon VARCHAR(100) COMMENT '节点图标',
  `order` INT NOT NULL DEFAULT 0 COMMENT '节点顺序',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  INDEX idx_group_id (group_id),
  INDEX idx_node_code (node_code),
  FOREIGN KEY (group_id) REFERENCES process_group(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流程节点表';

-- 4. 学生流程状态表
CREATE TABLE IF NOT EXISTS student_process_status (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  config_id BIGINT UNSIGNED NOT NULL COMMENT '流程配置ID',
  node_id BIGINT UNSIGNED NOT NULL COMMENT '节点ID',
  status TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0未开始 1进行中 2已完成 3已跳过',
  remark TEXT COMMENT '备注',
  started_at TIMESTAMP NULL COMMENT '开始时间',
  completed_at TIMESTAMP NULL COMMENT '完成时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT DEFAULT 0,
  UNIQUE KEY uk_student_node (student_id, node_id, deleted),
  INDEX idx_student_config (student_id, config_id),
  INDEX idx_status (status),
  FOREIGN KEY (config_id) REFERENCES process_config(id) ON DELETE CASCADE,
  FOREIGN KEY (node_id) REFERENCES process_node(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生流程状态表';

-- 5. 插入示例流程配置（本科生离校流程）
INSERT INTO process_config (batch_id, student_type, name, description, status) VALUES
(1, 'undergraduate', '本科生离校流程', '2026届本科生离校办理流程', 1);

-- 获取刚插入的配置ID（假设为1）
-- 插入分组
INSERT INTO process_group (config_id, name, `order`, description) VALUES
(1, '基础确认', 1, '学生基础信息确认'),
(1, '清算办理', 2, '财务、图书、宿舍等清算'),
(1, '最终办理', 3, '证书领取、离校办结');

-- 插入节点（需要根据实际group_id调整）
-- 注意：这里假设group_id分别为1,2,3，实际使用时需要根据插入后的ID调整
