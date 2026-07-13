-- AgentSDLC Ops 数据库初始化脚本
-- 使用方式: mysql -u root -p < init.sql

CREATE DATABASE IF NOT EXISTS agentsdlc_ops DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agentsdlc_ops;

-- 用户表
CREATE TABLE IF NOT EXISTS `user` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `display_name` VARCHAR(100) DEFAULT '',
    `focus` ENUM('product', 'dev', 'general') DEFAULT 'general' COMMENT '侧重标签',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 需求表
CREATE TABLE IF NOT EXISTS `requirement` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `phase` ENUM('idea', 'clarifying', 'structured', 'approved', 'executing', 'delivered', 'discarded', 'rejected') DEFAULT 'idea' COMMENT '当前阶段',
    `raw_idea` TEXT COMMENT '用户最初输入的模糊想法',
    `structured_content` TEXT COMMENT '结构化需求内容',
    `acceptance_criteria` TEXT COMMENT '验收标准列表',
    `clarifier_id` BIGINT NOT NULL COMMENT '澄清负责人',
    `executor_id` BIGINT COMMENT '执行负责人',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_clarifier` (`clarifier_id`),
    INDEX `idx_executor` (`executor_id`),
    INDEX `idx_phase` (`phase`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 执行规则表
CREATE TABLE IF NOT EXISTS `rule` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `name` VARCHAR(200) NOT NULL,
    `template_type` ENUM('conservative', 'standard', 'aggressive', 'custom') COMMENT '模板类型',
    `status` ENUM('draft', 'active', 'inactive') DEFAULT 'draft' COMMENT '状态',
    `permissions` TEXT COMMENT '允许操作列表',
    `prohibitions` TEXT COMMENT '禁止操作列表',
    `approval_points` TEXT COMMENT '审批点列表',
    `verification_requirements` TEXT COMMENT '验证要求',
    `requirement_id` BIGINT COMMENT '关联需求(1:1)',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX `uk_requirement` (`requirement_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- AI 对话表
CREATE TABLE IF NOT EXISTS `ai_conversation` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `type` ENUM('clarification', 'task_split', 'execution', 'review') COMMENT '对话类型',
    `context_type` ENUM('requirement', 'task', 'evidence') COMMENT '关联的上下文对象类型',
    `context_id` BIGINT COMMENT '关联的上下文对象ID',
    `messages` TEXT COMMENT '消息数组',
    `summary` TEXT COMMENT 'AI生成的对话摘要',
    `status` ENUM('active', 'closed') DEFAULT 'active' COMMENT '状态',
    `model` VARCHAR(100) COMMENT '使用的AI模型',
    `total_tokens` INT DEFAULT 0 COMMENT '总Token消耗',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_context` (`context_type`, `context_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 任务表
CREATE TABLE IF NOT EXISTS `task` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `requirement_id` BIGINT NOT NULL COMMENT '关联需求',
    `rule_id` BIGINT COMMENT '关联规则',
    `title` VARCHAR(200) NOT NULL,
    `task_type` ENUM('analysis', 'coding', 'testing', 'documentation') COMMENT '任务类型',
    `description` TEXT COMMENT '任务描述',
    `status` ENUM('pending', 'ready', 'executing', 'waiting_approval', 'completed', 'failed', 'rejected') DEFAULT 'pending' COMMENT '状态',
    `execution_log` TEXT COMMENT '执行过程日志',
    `conversation_id` BIGINT COMMENT '执行过程关联的AI对话',
    `produced_artifacts` TEXT COMMENT '产出物引用列表',
    `sort_order` INT DEFAULT 0 COMMENT '排序序号',
    `started_at` DATETIME COMMENT '开始执行时间',
    `completed_at` DATETIME COMMENT '完成时间',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_requirement` (`requirement_id`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 任务依赖关系表（DAG）
CREATE TABLE IF NOT EXISTS `task_dependency` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `task_id` BIGINT NOT NULL COMMENT '任务',
    `depends_on_task_id` BIGINT NOT NULL COMMENT '前置任务',
    UNIQUE INDEX `uk_dependency` (`task_id`, `depends_on_task_id`),
    INDEX `idx_task` (`task_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 证据包表
CREATE TABLE IF NOT EXISTS `evidence_pack` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `requirement_id` BIGINT NOT NULL COMMENT '关联需求(1:1)',
    `status` ENUM('collecting', 'pending_review', 'approved', 'rejected') DEFAULT 'collecting' COMMENT '状态',
    `requirement_tracing` TEXT COMMENT '需求追踪类证据',
    `acceptance_checklist` TEXT COMMENT '验收标准覆盖情况',
    `execution_logs` TEXT COMMENT '执行过程类证据',
    `rule_compliance` TEXT COMMENT '规则遵守情况',
    `conversation_refs` TEXT COMMENT 'AI对话引用',
    `test_results` TEXT COMMENT '验证结果类证据',
    `artifact_quality` TEXT COMMENT '产出物质量评估',
    `decision` ENUM('approved', 'rejected', 'pending', 'collecting', 'draft', 'pending_review', 'reviewed') DEFAULT 'pending' COMMENT '发布决策',
    `decision_reason` TEXT COMMENT '决策理由',
    `decided_at` DATETIME COMMENT '决策时间',
    `decided_by` BIGINT COMMENT '决策人',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE INDEX `uk_requirement` (`requirement_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 知识条目表
CREATE TABLE IF NOT EXISTS `knowledge` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `type` ENUM('prompt_template', 'requirement_template', 'rule_adjustment', 'lesson_learned') COMMENT '类型',
    `title` VARCHAR(200) NOT NULL,
    `content` TEXT NOT NULL,
    `tags` TEXT COMMENT '标签列表',
    `source_requirement_id` BIGINT COMMENT '来源需求',
    `status` ENUM('draft', 'pending_review', 'published', 'archived') DEFAULT 'draft' COMMENT '状态',
    `created_by` BIGINT COMMENT '创建人',
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_type` (`type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 预设数据 ==========

-- 预设规则模板
INSERT INTO `rule` (`name`, `template_type`, `status`, `permissions`, `prohibitions`, `approval_points`, `verification_requirements`) VALUES
('保守模式', 'conservative', 'active',
 '[\"读取代码库\", \"分析需求文档\"]',
 '[\"生成代码\", \"访问外部网络\", \"修改任何文件\"]',
 '[{\"point\": \"每步操作\", \"description\": \"每一步操作都需人工确认\"}]',
 '[{\"type\": \"全量测试\", \"description\": \"必须通过全量测试\"}, {\"type\": \"人工审查\", \"description\": \"所有产出需人工审查\"}]'),

('标准模式', 'standard', 'active',
 '[\"读取代码库\", \"生成代码\", \"运行单元测试\"]',
 '[\"访问生产环境\", \"修改数据库schema\", \"删除数据\"]',
 '[{\"point\": \"代码合并\", \"description\": \"代码合并前需人工确认\"}]',
 '[{\"type\": \"单元测试\", \"description\": \"单元测试通过即可\"}]'),

('激进模式', 'aggressive', 'active',
 '[\"读取代码库\", \"生成代码\", \"运行测试\", \"提交代码\"]',
 '[\"删除数据库\"]',
 '[{\"point\": \"发布前\", \"description\": \"仅发布前需人工确认\"}]',
 '[{\"type\": \"可选测试\", \"description\": \"可跳过测试\"}]');

-- 样例用户（密码: 123456 的BCrypt哈希）
INSERT INTO `user` (`username`, `password_hash`, `display_name`, `focus`) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '管理员', 'general'),
('zhangsan', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '张三', 'product'),
('lisi', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', '李四', 'dev');
