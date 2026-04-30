-- 楼栋宿管管理数据库表结构
-- 创建时间: 2026-04-17
-- 说明: 楼栋、寝室、学生住宿记录表

-- 1. 楼栋表
CREATE TABLE IF NOT EXISTS building (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL COMMENT '楼栋名称（如：1号楼）',
  `code` VARCHAR(20) NOT NULL COMMENT '楼栋编号（如：B01）',
  `campus` VARCHAR(50) DEFAULT NULL COMMENT '所属校区',
  `type` TINYINT NOT NULL DEFAULT 1 COMMENT '类型：1男生 2女生 3混合',
  `address` VARCHAR(200) DEFAULT NULL COMMENT '详细地址',
  `longitude` DECIMAL(10,7) DEFAULT NULL COMMENT '经度',
  `latitude` DECIMAL(10,7) DEFAULT NULL COMMENT '纬度',
  `manager_name` VARCHAR(50) DEFAULT NULL COMMENT '宿管员姓名',
  `manager_phone` VARCHAR(20) DEFAULT NULL COMMENT '宿管员电话',
  `manager_user_id` BIGINT DEFAULT NULL COMMENT '关联用户ID',
  `total_dorms` INT UNSIGNED DEFAULT 0 COMMENT '总寝室数',
  `total_beds` INT UNSIGNED DEFAULT 0 COMMENT '总床位数',
  `occupied_beds` INT UNSIGNED DEFAULT 0 COMMENT '已入住人数',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0停用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_code` (`code`, `deleted`),
  INDEX `idx_campus` (`campus`),
  INDEX `idx_type` (`type`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='楼栋表';

-- 2. 寝室表
CREATE TABLE IF NOT EXISTS dormitory (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `building_id` BIGINT UNSIGNED NOT NULL COMMENT '楼栋ID',
  `room_no` VARCHAR(20) NOT NULL COMMENT '寝室号（如：301）',
  `floor` INT DEFAULT NULL COMMENT '楼层（从room_no解析）',
  `capacity` INT UNSIGNED NOT NULL DEFAULT 4 COMMENT '标准入住人数',
  `occupied_count` INT UNSIGNED DEFAULT 0 COMMENT '当前入住人数',
  `status` TINYINT DEFAULT 2 COMMENT '状态：0空置 1已满 2未满',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_building_room` (`building_id`, `room_no`, `deleted`),
  INDEX `idx_floor` (`floor`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`building_id`) REFERENCES `building`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='寝室表';

-- 3. 学生住宿记录表
CREATE TABLE IF NOT EXISTS student_dorm (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT UNSIGNED NOT NULL COMMENT '学生ID',
  `student_no` VARCHAR(50) NOT NULL COMMENT '学号（冗余）',
  `student_name` VARCHAR(50) DEFAULT NULL COMMENT '姓名（冗余）',
  `dormitory_id` BIGINT UNSIGNED NOT NULL COMMENT '寝室ID',
  `check_in_date` DATE NOT NULL COMMENT '入住日期',
  `check_out_date` DATE DEFAULT NULL COMMENT '退寝日期',
  `check_out_type` TINYINT DEFAULT NULL COMMENT '退寝方式：1学生申请 2宿管办理',
  `check_out_operator` BIGINT DEFAULT NULL COMMENT '办理人ID',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态：0在住 1已退寝',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_student_dorm` (`student_id`, `dormitory_id`, `deleted`),
  INDEX `idx_student_no` (`student_no`),
  INDEX `idx_dormitory` (`dormitory_id`),
  INDEX `idx_status` (`status`),
  FOREIGN KEY (`dormitory_id`) REFERENCES `dormitory`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生住宿记录表';

-- 插入示例数据
INSERT INTO building (name, code, campus, type, address, manager_name, manager_phone, total_dorms, total_beds, occupied_beds) VALUES
('1号楼', 'B01', '主校区', 1, '北京市海淀区学院路1号', '张阿姨', '13800138001', 120, 480, 450),
('2号楼', 'B02', '主校区', 2, '北京市海淀区学院路2号', '李阿姨', '13800138002', 100, 400, 380);
