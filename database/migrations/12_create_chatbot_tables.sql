-- 离校小助手配置数据库表结构
-- 创建时间: 2026-04-20
-- 说明: 智能问答机器人配置管理

-- 1. 小助手基础配置表
CREATE TABLE IF NOT EXISTS chatbot_config (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `name` VARCHAR(100) NOT NULL DEFAULT '离校小助手' COMMENT '助手名称',
  `welcome_message` VARCHAR(500) DEFAULT '你好！我是离校小助手，有什么可以帮你的吗？' COMMENT '欢迎语',
  `avatar` VARCHAR(500) COMMENT '头像URL',
  `position` VARCHAR(20) DEFAULT 'right' COMMENT '显示位置：left左侧 right右侧',
  `auto_open` TINYINT DEFAULT 1 COMMENT '是否自动展开：0否 1是',
  `show_history` TINYINT DEFAULT 1 COMMENT '是否显示历史记录：0否 1是',
  `is_default` TINYINT DEFAULT 0 COMMENT '是否为默认配置：0否 1是',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` TINYINT DEFAULT 0 COMMENT '是否删除',
  UNIQUE KEY `uk_batch_default` (`batch_id`, `is_default`, `deleted`),
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='小助手基础配置表';

-- 2. 知识库分类表
CREATE TABLE IF NOT EXISTS chatbot_category (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `name` VARCHAR(100) NOT NULL COMMENT '分类名称',
  `description` VARCHAR(500) COMMENT '分类描述',
  `icon` VARCHAR(100) COMMENT '图标',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库分类表';

-- 3. 知识库表
CREATE TABLE IF NOT EXISTS chatbot_knowledge (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `category_id` BIGINT UNSIGNED COMMENT '分类ID',
  `title` VARCHAR(200) NOT NULL COMMENT '知识标题',
  `content` TEXT NOT NULL COMMENT '知识内容',
  `keywords` VARCHAR(500) COMMENT '关键词（逗号分隔）',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `view_count` INT DEFAULT 0 COMMENT '浏览次数',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_category_id` (`category_id`),
  INDEX `idx_status` (`status`),
  FULLTEXT INDEX `ft_title_content` (`title`, `content`),
  FOREIGN KEY (`category_id`) REFERENCES chatbot_category(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库表';

-- 4. 常见问题表
CREATE TABLE IF NOT EXISTS chatbot_faq (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `question` VARCHAR(500) NOT NULL COMMENT '问题',
  `answer` TEXT NOT NULL COMMENT '答案',
  `category` VARCHAR(100) COMMENT '分类',
  `hot` TINYINT DEFAULT 0 COMMENT '是否热门：0否 1是',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_user` BIGINT DEFAULT NULL COMMENT '创建者',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_hot` (`hot`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='常见问题表';

-- 5. 快捷问题表
CREATE TABLE IF NOT EXISTS chatbot_quick_question (
  `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT UNSIGNED NOT NULL COMMENT '批次ID',
  `question` VARCHAR(200) NOT NULL COMMENT '问题',
  `sort_order` INT DEFAULT 0 COMMENT '排序顺序',
  `status` TINYINT DEFAULT 1 COMMENT '状态：0禁用 1启用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` TINYINT DEFAULT 0,
  INDEX `idx_batch_id` (`batch_id`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='快捷问题表';

-- 插入默认配置
INSERT INTO chatbot_config (batch_id, name, welcome_message, position, auto_open, show_history, is_default, status) VALUES
(1, '离校小助手', '你好！我是离校小助手，有什么可以帮你的吗？\n\n你可以问我关于：\n• 离校流程办理\n• 财务费用缴纳\n• 宿舍退宿手续\n• 图书馆还书\n• 证书领取等问题', 'right', 1, 1, 1, 1);

-- 插入默认分类
INSERT INTO chatbot_category (batch_id, name, description, icon, sort_order, status) VALUES
(1, '离校流程', '离校手续办理相关问题', 'List', 1, 1),
(1, '财务缴费', '学费、住宿费等费用问题', 'Money', 2, 1),
(1, '宿舍退宿', '宿舍退宿办理相关问题', 'House', 3, 1),
(1, '图书馆', '图书归还、赔偿等问题', 'Reading', 4, 1),
(1, '证书领取', '毕业证、学位证领取问题', 'DocumentChecked', 5, 1);

-- 插入默认知识条目
INSERT INTO chatbot_knowledge (batch_id, category_id, title, content, keywords, sort_order, status) VALUES
(1, 1, '离校流程办理步骤', '离校流程办理步骤如下：\n1. 登录系统完成信息确认\n2. 缴清各项费用（学费、住宿费等）\n3. 归还图书馆借阅图书\n4. 办理宿舍退宿手续\n5. 领取离校办结单\n6. 领取毕业证书', '流程,步骤,办理,离校', 1, 1),
(1, 2, '学费缴纳方式', '学费缴纳方式：\n1. 在线支付：通过学校财务系统在线缴费\n2. 银行转账：转账至学校指定账户\n3. 现场缴费：到财务处现场缴费\n\n如有疑问请联系财务处。', '学费,缴纳,支付,缴费', 1, 1),
(1, 3, '宿舍退宿流程', '宿舍退宿流程：\n1. 清空个人物品\n2. 到宿管处办理退宿登记\n3. 宿管检查宿舍设施\n4. 签字确认退宿\n5. 退还钥匙\n\n注意：请提前一天预约退宿时间。', '退宿,宿舍,办理,手续', 1, 1);

-- 插入默认FAQ
INSERT INTO chatbot_faq (batch_id, question, answer, category, hot, sort_order, status) VALUES
(1, '离校系统登录密码是什么？', '初始密码为身份证后6位，首次登录后请修改密码。如忘记密码，请联系辅导员重置。', '账户问题', 1, 1, 1),
(1, '离校流程需要几天完成？', '一般情况下，离校流程可在1-2个工作日内完成。建议提前3-5天开始办理，避免最后时间集中办理导致排队。', '离校流程', 1, 2, 1),
(1, '费用缴清后多久能拿到办结单？', '费用缴清后，系统自动更新状态，一般10分钟内可生成办结单。如遇系统延迟，请耐心等待或联系财务处。', '财务缴费', 1, 3, 1),
(1, '图书丢了怎么办？', '图书丢失需要到图书馆办理赔偿手续，按图书原价赔偿。赔偿完成后，系统会自动更新还书状态。', '图书馆', 1, 4, 1),
(1, '宿舍设施损坏需要赔偿吗？', '宿舍设施如有损坏，需按损坏程度进行赔偿。正常损耗除外。具体赔偿标准请咨询宿管或查看《学生宿舍管理规定》。', '宿舍退宿', 0, 5, 1);

-- 插入默认快捷问题
INSERT INTO chatbot_quick_question (batch_id, question, sort_order, status) VALUES
(1, '离校流程是什么？', 1, 1),
(1, '如何缴纳费用？', 2, 1),
(1, '宿舍怎么退宿？', 3, 1),
(1, '图书丢了怎么办？', 4, 1),
(1, '什么时候能领毕业证？', 5, 1);
