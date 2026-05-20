# 基于 CC Agent Teams 简易复现淘宝等购物系统

> 使用 **Claude Code Agent Teams** 多智能体协作，16 期迭代，复现一个类淘宝电商购物系统

---

## 项目简介

本项目通过 **CC Agent Teams（Claude Code 多智能体协作）** 模式，将 Claude Code 组织为"一人四角色"的虚拟团队，从零复现了一个功能完整的电商购物系统。涵盖商品搜索、购物车、订单结算、用户认证、管理后台、交易分析等核心电商能力。

### 核心功能

| 功能模块 | 说明 |
|----------|------|
| 商品搜索 | Elasticsearch 全文搜索，支持关键词/分类/价格筛选，无限滚动加载 |
| 购物车 | 增删改查、会话隔离 + 用户关联、登录自动合并 |
| 用户认证 | JWT + bcrypt，三级角色权限（超级管理员 / 子管理员 / 普通用户） |
| 订单系统 | 从购物车结算、模拟支付、订单管理 |
| 管理后台 | 商品 CRUD、子管理员管理、交易额分析 |
| 交易分析 | 日/月/年交易额、商品购买率排行、复购率统计 |
| 评论系统 | 用户真实评论、星级评分 |
| 沉浸式 UI | 全屏 Hero 动画、滚动渐现、毛玻璃效果、动态渐变背景 |

---

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| **后端框架** | FastAPI | 0.104.1 |
| **ORM** | SQLAlchemy (async) | 2.0.23 |
| **数据库** | PostgreSQL | 15 |
| **搜索引擎** | Elasticsearch | 8.11.0 |
| **DB 驱动** | asyncpg | >=0.29.0 |
| **认证** | JWT + bcrypt | PyJWT >=2.8.0 |
| **前端框架** | React + TypeScript | 18 / 5.2 |
| **构建工具** | Vite | 5.0 |
| **容器化** | Docker Compose | - |

---

## CC Agent Teams 协作模式

### 角色分工

| 角色 | 智能体 | 职责 |
|------|--------|------|
| 管理者 / 架构师 | Claude Code | 需求分析、任务拆分、代码审查、最终验收 |
| 后端执行者 | Claude Code (subagent) | API 实现、数据库操作、ES 集成 |
| 前端执行者 | Claude Code (subagent) | 页面组件、交互逻辑、样式开发 |
| 测试工程师 | Claude Code (subagent) | 编写测试用例、执行功能测试、输出测试报告 |

### 协作流程

```
需求输入 → 管理者分析拆分 → 并行分配后端/前端/测试任务
                ↓                    ↓                ↓
           后端 Agent           前端 Agent        测试 Agent
           (API + DB)         (UI + 交互)      (用例 + 验证)
                ↓                    ↓                ↓
                └──── 交叉审计 ────┘                ↓
                        ↓                          ↓
                   管理者验收 ←─────── 测试报告
```

### 五步决策链

1. **需求理解**：区分现实问题与想象问题，拒绝过度设计
2. **任务拆分**：将任务拆分为前后端独立子任务
3. **分配与降级**：根据任务类型分配执行者，设置降级策略
4. **交叉审计**：执行者互相审查代码质量
5. **最终验收**：检查接口对齐、安全风险和测试覆盖

---

## 开发迭代（16 期）

| 阶段 | 功能 |
|------|------|
| 一期 | 商品搜索、分类筛选、价格筛选、无限滚动、骨架屏 |
| 二期 | 购物车（增删改查）、商品详情弹窗、视觉优化、Toast 通知 |
| 三期 | 用户认证（JWT）、角色权限、商品图片轮播、性能参数、用户评论 |
| 四期 | 管理后台（子管理员管理、商品管理、样式、路由） |
| 五期 | 购物车状态管理修复、后端 API 验证、前后端功能联调 |
| 六期 | 管理后台弹窗修复、导航栏遮挡修复 |
| 七期 | 清空预设评论、管理员登录跳转优化 |
| 八期 | 弹窗加宽、购物车角标、图片上传、商品编辑优化、真实图片 |
| 九期 | 弹窗进一步加宽、图片预览功能、数据同步修复 |
| 十期 | 弹窗深度修复、图片显示修复、子管理员删除修复、全面测试 |
| 十一期 | 订单结算系统、交易额分析、购物车图片显示 |
| 十二期 | PostgreSQL 迁移、Elasticsearch 搜索集成、Docker 环境配置 |
| 十三期 | 订单系统修复、交易统计修复、前端 Token 修复、支付弹窗 |
| 十四期 | 交易分析增强（月/年交易额、商品购买率、复购率）、UI 优化 |
| 十五期 | 交易分析数据修复、UI 美化（动态渐变背景、毛玻璃效果） |
| 十六期 | 统计 API 路径修复、首页全屏 Hero 动画、商品滚动渐现效果 |

---

## 项目结构

```
Sub-Agents/
├── README.md                           # 本文件
├── PROJECT.md                          # 项目详细文档
├── backend/                            # 后端服务
│   ├── docker-compose.yml              # Docker 配置（PostgreSQL + Elasticsearch）
│   ├── requirements.txt                # Python 依赖
│   └── app/
│       ├── main.py                     # FastAPI 应用入口
│       ├── config.py                   # 配置（数据库连接等）
│       ├── database.py                 # SQLAlchemy 引擎与会话
│       ├── models/                     # 数据模型（Product, Cart, User, Order...）
│       ├── schemas/                    # Pydantic 验证模型
│       ├── services/                   # 业务逻辑（ES 搜索、购物车）
│       ├── routers/                    # API 路由（商品、购物车、认证、管理、订单、统计）
│       ├── utils/                      # 工具函数（JWT + bcrypt）
│       └── seed.py                     # 种子数据脚本（52 商品 + 6 用户）
│
└── frontend/                           # 前端应用
    └── src/
        ├── api/                        # API 封装（商品、购物车、认证、管理、订单、统计）
        ├── components/                 # 组件（SearchBox, CartDrawer, HeroSection...）
        ├── pages/                      # 页面（Login, Checkout, Orders, Admin...）
        ├── hooks/                      # 自定义 Hooks（useDebounce, useInfiniteScroll, useInView）
        ├── types/                      # TypeScript 类型定义
        └── styles/                     # 全局样式（动态渐变 + 毛玻璃主题）
```

---

## Quick Start

### 前置条件

- Python 3.12+
- Node.js 18+
- Docker Desktop（已安装并启动）

### 1. 启动基础设施

```bash
cd backend
docker-compose up -d
```

启动 PostgreSQL 15（端口 5432）和 Elasticsearch 8.11.0（端口 9200）。

### 2. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt
```

### 3. 配置环境变量

创建 `backend/.env`：

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ecommerce
ELASTICSEARCH_URL=http://localhost:9200
ES_INDEX_NAME=products
```

### 4. 启动后端

```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

首次启动会自动创建数据库表、初始化 ES 索引、生成种子数据。

### 5. 启动前端

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

### 6. 访问系统

| 服务 | 地址 |
|------|------|
| 前端页面 | http://localhost:3000 |
| 后端 API | http://localhost:8000 |
| API 文档 | http://localhost:8000/docs |

### 预设账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 超级管理员 | yanxulong | 123456 |
| 测试用户 | 张三 / 李四 / 王五 / 赵六 / 钱七 | 123456 |

---

## API 概览

| 模块 | 接口 | 说明 |
|------|------|------|
| 商品搜索 | `GET /api/products/search` | 关键词 / 分类 / 价格 / 分页 |
| 商品详情 | `GET /api/products/{id}` | 含图片、参数、评论 |
| 购物车 | `GET/POST/PUT/DELETE /api/cart` | 增删改查 |
| 用户认证 | `POST /api/auth/login` | JWT 登录 |
| 订单系统 | `POST /api/orders/create` | 从购物车创建订单 |
| 管理后台 | `GET/POST/PUT/DELETE /api/admin/*` | 商品、子管理员管理 |
| 交易统计 | `GET /api/orders/stats` | 日交易额分析 |
| 月度统计 | `GET /api/statistics/monthly` | 近 12 个月交易额 |
| 年度统计 | `GET /api/statistics/yearly` | 近 5 年交易额 |
| 商品排行 | `GET /api/statistics/product-purchase-rate` | 销量 TOP 20 |
| 复购率 | `GET /api/statistics/repurchase-rate` | 用户复购分析 |

---

## Docker 服务

| 服务 | 镜像 | 端口 | 用途 |
|------|------|------|------|
| PostgreSQL | postgres:15 | 5432 | 主数据库 |
| Elasticsearch | elasticsearch:8.11.0 | 9200 | 全文搜索引擎 |

---

## 关键实现

### Elasticsearch 搜索 + Fallback

搜索优先使用 Elasticsearch 全文搜索，ES 不可用时自动 fallback 到数据库 LIKE 查询，确保系统韧性。

### 购物车双标识

购物车支持会话隔离（session_id）和用户关联（user_id），登录后自动合并购物车数据。

### 沉浸式首页

全屏 Hero 动画区域（Canvas 粒子 + 动态渐变），下滑时商品卡片通过 Intersection Observer 逐个渐现。

### 毛玻璃 UI

全局动态渐变背景 + `backdrop-filter: blur()` 毛玻璃效果，覆盖导航栏、卡片、弹窗、侧边栏等组件。

---

## 已知限制

1. **支付**：模拟支付流程，无实际支付网关集成
2. **搜索分词**：Elasticsearch 标准分词器对中文支持有限，可安装 IK 分词器插件优化

---

## 许可证

MIT
