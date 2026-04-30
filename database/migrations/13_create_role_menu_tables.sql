-- 角色菜单权限配置数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 基于RBAC的权限管理

-- 1. 菜单表
CREATE TABLE IF NOT EXISTS system_menu (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `parent_id` BIGINT DEFAULT 0 COMMENT '父菜单ID，0为根菜单',
  `name` VARCHAR(100) NOT NULL COMMENT '菜单名称',
  `title` VARCHAR(100) COMMENT '显示标题',
  `icon` VARCHAR(100) COMMENT '图标',
  `path` VARCHAR(200) COMMENT '路由路径',
  `component` VARCHAR(200) COMMENT '组件路径',
  `permission` VARCHAR(100) COMMENT '权限标识',
  `menu_type` TINYINT DEFAULT 1 COMMENT '菜单类型：1目录 2菜单 3按钮',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `visible` TINYINT DEFAULT 1 COMMENT '是否可见：0否 1是',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_parent_id` (`parent_id`),
  INDEX `idx_menu_type` (`menu_type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜单表';

-- 2. 角色表
CREATE TABLE IF NOT EXISTS system_role (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL COMMENT '角色编码',
  `name` VARCHAR(100) NOT NULL COMMENT '角色名称',
  `description` VARCHAR(500) COMMENT '角色描述',
  `data_scope` TINYINT DEFAULT 1 COMMENT '数据范围：1全部 2本部门 3本部门及下级 4仅本人',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  UNIQUE KEY `uk_code` (`code`, `deleted`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 3. 用户角色关联表
CREATE TABLE IF NOT EXISTS user_role (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `role_id` BIGINT UNSIGNED NOT NULL COMMENT '角色ID',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_role_id` (`role_id`),
  FOREIGN KEY (`role_id`) REFERENCES system_role(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 4. 角色菜单权限表
CREATE TABLE IF NOT EXISTS role_menu (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `role_id` BIGINT UNSIGNED NOT NULL COMMENT '角色ID',
  `menu_id` BIGINT UNSIGNED NOT NULL COMMENT '菜单ID',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uk_role_menu` (`role_id`, `menu_id`),
  INDEX `idx_role_id` (`role_id`),
  INDEX `idx_menu_id` (`menu_id`),
  FOREIGN KEY (`role_id`) REFERENCES system_role(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`menu_id`) REFERENCES system_menu(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色菜单权限表';

-- 插入默认菜单
INSERT INTO system_menu (parent_id, name, title, icon, path, component, permission, menu_type, sort_order, visible, status) VALUES
-- 系统管理
(0, 'System', '系统管理', 'Setting', '/system', NULL, 'system:manage', 1, 100, 1, 1),
(1, 'User', '用户管理', 'User', '/system/user', 'system/user/index', 'system:user:list', 2, 1, 1, 1),
(1, 'Role', '角色管理', 'UserFilled', '/system/role', 'system/role/index', 'system:role:list', 2, 2, 1, 1),
(1, 'Menu', '菜单管理', 'Menu', '/system/menu', 'system/menu/index', 'system:menu:list', 2, 3, 1, 1),
-- 离校管理
(0, 'Leave', '离校管理', 'School', '/leave', NULL, 'leave:manage', 1, 200, 1, 1),
(5, 'Batch', '批次管理', 'Calendar', '/leave/batch', 'leave/batch/index', 'leave:batch:list', 2, 1, 1, 1),
(5, 'Process', '流程配置', 'Connection', '/leave/process', 'leave/process/index', 'leave:process:list', 2, 2, 1, 1),
(5, 'Student', '学生管理', 'User', '/leave/student', 'leave/student/index', 'leave:student:list', 2, 3, 1, 1),
(5, 'Overview', '数据总览', 'DataLine', '/leave/overview', 'leave/overview/index', 'leave:overview:view', 2, 4, 1, 1),
-- 业务办理
(0, 'Business', '业务办理', 'Briefcase', '/business', NULL, 'business:manage', 1, 300, 1, 1),
(10, 'InfoConfirm', '信息确认', 'Edit', '/business/info-confirm', 'business/info-confirm/index', 'business:info-confirm:list', 2, 1, 1, 1),
(10, 'Finance', '财务缴费', 'Money', '/business/finance', 'business/finance/index', 'business:finance:list', 2, 2, 1, 1),
(10, 'Boolean', '是否环节', 'Check', '/business/boolean', 'business/boolean/index', 'business:boolean:list', 2, 3, 1, 1),
(10, 'Completion', '办结单', 'DocumentChecked', '/business/completion', 'business/completion/index', 'business:completion:list', 2, 4, 1, 1),
-- 退寝管理
(0, 'Checkout', '退寝管理', 'House', '/checkout', NULL, 'checkout:manage', 1, 400, 1, 1),
(15, 'Building', '楼栋管理', 'OfficeBuilding', '/checkout/building', 'checkout/building/index', 'checkout:building:list', 2, 1, 1, 1),
(15, 'CheckoutManage', '退寝办理', 'Key', '/checkout/manage', 'checkout/manage/index', 'checkout:manage:list', 2, 2, 1, 1),
-- 首页配置
(0, 'Homepage', '首页配置', 'HomeFilled', '/homepage', NULL, 'homepage:manage', 1, 500, 1, 1),
(18, 'Config', '首页配置', 'Setting', '/homepage/config', 'homepage/config/index', 'homepage:config:edit', 2, 1, 1, 1),
(18, 'Chatbot', '小助手配置', 'ChatDotRound', '/homepage/chatbot', 'homepage/chatbot/index', 'homepage:chatbot:edit', 2, 2, 1, 1);

-- 插入默认角色
INSERT INTO system_role (code, name, description, data_scope, sort_order, status) VALUES
('admin', '超级管理员', '系统超级管理员，拥有所有权限', 1, 1, 1),
('teacher', '教师', '普通教师，管理本部门数据', 2, 2, 1),
('dorm_manager', '宿管', '宿舍管理员，管理宿舍相关数据', 2, 3, 1),
('finance', '财务', '财务人员，管理财务相关数据', 2, 4, 1),
('library', '图书馆', '图书馆管理员，管理图书相关数据', 2, 5, 1),
('student', '学生', '学生用户', 4, 6, 1);

-- 给超级管理员分配所有菜单权限
INSERT INTO role_menu (role_id, menu_id)
SELECT 1, id FROM system_menu WHERE deleted = 0;

-- 给教师分配部分权限
INSERT INTO role_menu (role_id, menu_id) VALUES
(2, 5), (2, 6), (2, 7), (2, 8), (2, 9), -- 离校管理
(2, 10), (2, 11), (2, 12), (2, 13), (2, 14), -- 业务办理
(2, 18), (2, 19), (2, 20); -- 首页配置

-- 给宿管分配退寝权限
INSERT INTO role_menu (role_id, menu_id) VALUES
(3, 15), (3, 16), (3, 17);

-- 给财务分配财务权限
INSERT INTO role_menu (role_id, menu_id) VALUES
(4, 10), (4, 12);

-- 给图书馆分配图书权限
INSERT INTO role_menu (role_id, menu_id) VALUES
(5, 10), (5, 13);

-- 给学生分配首页和个人中心权限
INSERT INTO role_menu (role_id, menu_id) VALUES
(6, 18), (6, 19), (6, 20);
