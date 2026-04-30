-- 用户表和学生主表
-- 创建时间: 2026-04-27
-- 说明: 创建 sys_users 用户表和 students 学生主表，关联已有的 user_role 角色

-- 1. 系统用户表
CREATE TABLE IF NOT EXISTS `sys_users` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(bcrypt)',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `gender` VARCHAR(10) DEFAULT NULL COMMENT '性别: male/female/other',
  `department` VARCHAR(100) DEFAULT NULL COMMENT '院系/部门',
  `student_no` VARCHAR(50) DEFAULT NULL COMMENT '学号(学生用户)',
  `user_type` TINYINT NOT NULL DEFAULT 1 COMMENT '用户类型: 1管理员 2教师 3学生',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
  `last_login_time` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_username` (`username`, `deleted`),
  INDEX `idx_user_type` (`user_type`),
  INDEX `idx_student_no` (`student_no`),
  INDEX `idx_department` (`department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- 2. 学生主表
CREATE TABLE IF NOT EXISTS `students` (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_no` VARCHAR(50) NOT NULL COMMENT '学号',
  `name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `gender` VARCHAR(10) DEFAULT NULL COMMENT '性别: male/female/other',
  `id_card` VARCHAR(18) DEFAULT NULL COMMENT '身份证号',
  `department` VARCHAR(100) DEFAULT NULL COMMENT '院系',
  `major` VARCHAR(100) DEFAULT NULL COMMENT '专业',
  `class_name` VARCHAR(100) DEFAULT NULL COMMENT '班级',
  `student_type` VARCHAR(20) DEFAULT 'undergraduate' COMMENT '学生类型: undergraduate/postgraduate/doctor',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '关联sys_users的ID',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_student_no` (`student_no`, `deleted`),
  INDEX `idx_department` (`department`),
  INDEX `idx_major` (`major`),
  INDEX `idx_class_name` (`class_name`),
  INDEX `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生主表';

-- 插入默认管理员用户 (密码: 123456, bcrypt hash)
INSERT INTO `sys_users` (`username`, `password`, `name`, `user_type`, `status`) VALUES
('admin', '$2b$10$sOV02r2ZatGPrfVXKxEKieS2xNVVwIBjai8yyhIgHJ3FgMznuraN2', '系统管理员', 1, 1),
('teacher', '$2b$10$sOV02r2ZatGPrfVXKxEKieS2xNVVwIBjai8yyhIgHJ3FgMznuraN2', '张教师', 2, 1),
('children', '$2b$10$sOV02r2ZatGPrfVXKxEKieS2xNVVwIBjai8yyhIgHJ3FgMznuraN2', '李学生', 3, 1);

-- 为默认用户分配角色 (关联已有 system_role 表)
INSERT INTO `user_role` (`user_id`, `role_id`) VALUES
(1, 1),  -- admin -> 超级管理员
(2, 2),  -- teacher -> 教师
(3, 6);  -- children -> 学生

-- 插入测试学生数据
INSERT INTO `students` (`id`, `student_no`, `name`, `gender`, `department`, `major`, `class_name`, `student_type`, `user_id`) VALUES
(1, '20210001', '李学生', 'male', '计算机学院', '软件工程', '软工2101', 'undergraduate', 3),
(2, '20210002', '王同学', 'female', '计算机学院', '计算机科学', '计科2101', 'undergraduate', NULL),
(3, '20210003', '赵研究生', 'male', '计算机学院', '人工智能', 'AI2101', 'postgraduate', NULL);
