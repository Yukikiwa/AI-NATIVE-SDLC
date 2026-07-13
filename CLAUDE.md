# AgentSDLC Ops 项目说明

## 项目概述

**AgentSDLC Ops** — AI-Native SDLC 控制平面原型。服务于「FDE + AI」的协同交付模式，聚焦「需求→规则→验证」闭环。

## 核心设计决策（已确认，不可随意修改）

### 产品定位
- 不是 CRUD，不是项目管理工具，是**人-Agent 协同控制平面**
- 核心差异化：规则先于放权、验证先于发布
- 角色模型：FDE + AI，支持两阶段分派（澄清负责人 + 执行负责人）

### 核心对象（7个）
- User（用户）：侧重标签 product/dev/general
- Requirement（需求）：想法和结构化需求是同一对象的两个阶段
- Rule（执行规则）：预设模板（保守/标准/激进）+ 可微调
- AIConversation（AI对话）：前端直调AI API产生的对话记录
- Task（任务）：按类型拆分（analysis/coding/testing/documentation），支持DAG依赖
- EvidencePack（证据包）：四类结构化（需求追踪/执行过程/验证结果/发布决策）
- Knowledge（知识条目）：四类沉淀物（Prompt模板/需求结构模板/规则调整/教训修正）

### 关键约束规则（R1-R7）
- R1: 需求未approved不可创建任务
- R2: 规则未active任务不可开始执行
- R3: AI触碰禁止操作前端拦截
- R4: 审批点触发暂停AI调用
- R5: 任务未completed不可进入发布
- R6: 证据包四类不完整不可决策
- R7: 发布决策必须由人做出

## 技术栈（已确认）

| 层 | 技术 |
|----|------|
| 后端 | Java 8 + Spring Boot 2.7.10 + MyBatis-Plus 3.5.4 + MySQL 8.0 |
| 认证 | Sa-Token 1.34.0 |
| API文档 | Knife4j 4.1.0 |
| 前端 | React 18 + UmiJS 4 + Ant Design 5 + Pro Components |
| 状态管理 | Valtio |
| 包管理 | pnpm |
| UI风格 | 极简专业风 + 翠绿主色 #059669 |

## 页面交互（已确认）

- 全局：左侧边栏导航（ProLayout）
- 登录/注册：同页Tab切换
- 工作台：上下布局，待我澄清/待我执行分区
- 需求详情页：左右分栏，右侧按阶段自动切换（对话→规则+拆分→任务→证据）
- 规则选择：卡片三选一 + 可微调
- 任务拆分：可编辑列表（AI生成 + 人工确认）
- 任务执行页：左右分栏（左侧AI输出 + 右侧状态面板）
- 证据中心：列表+详情双页，详情Tab四类证据
- 知识库：左右分栏列表+详情
- 用户设置：单页分区表单

## 编码约束（铁律）

### 优先级
- **P0 全部完成前，不允许做任何 P1/P2**
- P0: 认证 + 需求CRUD/状态 + 需求详情页 + 规则选择 + 任务拆分 + 证据包 + 端到端演示
- P1: Dashboard + 分派 + DAG依赖 + 知识库 + 证据Tab
- P2: 用户设置 + AI自动提炼 + 搜索筛选 + 美化

### 四条红线
1. P0主流程Day 2结束前跑通，否则应急模式砍P1/P2
2. 后端API先于前端页面
3. 1小时内搞不定就换最简方案
4. AI API卡住立即切模拟数据

### 工程纪律
- Git：单分支main直接开发
- 提交：每完成一个模块就提交，格式 `feat: 完成xxx模块`
- 后端：Controller不写业务逻辑；统一响应 `{code, message, data}`
- 前端：页面组件与通用组件分离；API调用集中在services层

## 数据模型（8张表）

user / requirement / rule / ai_conversation / task / task_dependency / evidence_pack / knowledge

详细字段见 docs/技术设计说明.md §3

## 交付证据（持续更新）

项目过程中必须持续收集和更新交付证据，见 submission-template/evidence/交付证据包.md

## 项目目录结构

```
submission-template/
├── source/                 # 源代码（后端 + 前端）
├── docs/                   # 设计文档
├── ai-record/              # AI协作记录
├── evidence/               # 交付证据包
└── screenshots/            # 页面截图
```

## 持续更新要求

在项目进行的每个阶段、每次重要修改后，必须同时更新以下两个文件：

1. **AI 协作记录**：`submission-template/ai-record/AI协作记录.md`
   - 记录 AI 生成的内容、被采纳/拒绝的建议、人的关键决策、AI 错误和改进方向

2. **交付证据包**：`submission-template/evidence/交付证据包.md`
   - 更新功能实现状态、执行日志、审批记录

这是全局约束，在每次对话和任务执行时都必须遵守。

## 执行确认规则

每次执行任务时，必须先称呼"陛下"并声明正在遵守 CLAUDE.md 约定，以此确认已阅读并遵循本文档的所有规则。例如："陛下，遵照 CLAUDE.md 约定，开始执行……"