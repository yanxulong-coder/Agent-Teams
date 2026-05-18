# 电商商品搜索与筛选平台

> 基于 **Claude Code Agent Teams** 多智能体协作开发，12 期迭代，2 天完成全栈电商系统

---

## 项目简介

本项目是一个功能完整的电商商品搜索与筛选平台，采用 **CC Agent Teams（Claude Code 多智能体协作）** 模式开发。通过将 Claude Code 组织为"一人三角色"的虚拟协作团队，实现了从需求分析到代码交付的全流程自动化。

### 核心能力

- **全文搜索**：Elasticsearch 8.11.0 支持中文商品搜索，fallback 到 SQL LIKE
- **购物车系统**：会话隔离 + 用户关联，支持增删改查
- **用户认证**：JWT + bcrypt，三级角色权限（超级管理员 / 子管理员 / 普通用户）
- **管理后台**：商品 CRUD、子管理员管理、交易额分析
- **订单系统**：从购物车结算、模拟支付、订单管理
- **评论系统**：用户真实评论、星级评分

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

## CC Agent Teams 实现方式

### 角色分工

| 角色 | 智能体 | 职责 |
|------|--------|------|
| 管理者/架构师 | Claude Code | 需求分析、任务拆分、代码审查、最终验收 |
| 后端执行者 | Claude Code (subagent) | API 实现、数据库操作、ES 集成 |
| 前端执行者 | Claude Code (subagent) | 页面组件、交互逻辑、样式开发 |

### 五步决策链

1. **需求理解**：区分现实问题与想象问题，拒绝过度设计
2. **任务拆分**：将任务拆分为前后端独立子任务
3. **分配与降级**：根据任务类型分配执行者，设置降级策略
4. **交叉审计**：执行者互相审查代码质量
5. **最终验收**：检查接口对齐、安全风险和测试覆盖

### 输出规范

所有输出统一为 `changedFiles / diffSummary / testResults / risks` 格式，确保结果可整合、可追溯。

---

## 开发阶段（12 期迭代）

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

---

## 项目结构

```
Sub-Agents/
├── PROJECT.md                          # 项目详细文档
├── backend/                            # 后端服务
│   ├── docker-compose.yml              # Docker 配置（PostgreSQL + Elasticsearch）
│   ├── requirements.txt                # Python 依赖
│   ├── .env                            # 环境变量配置
│   └── app/
│       ├── main.py                     # FastAPI 应用入口
│       ├── config.py                   # 配置（数据库连接等）
│       ├── database.py                 # SQLAlchemy 引擎与会话
│       ├── models/                     # 数据模型（Product, Cart, User, Order...）
│       ├── schemas/                    # Pydantic 验证模型
│       ├── services/                   # 业务逻辑（ES 搜索、购物车）
│       ├── routers/                    # API 路由（商品、购物车、认证、管理、订单）
│       ├── utils/                      # 工具函数（JWT + bcrypt）
│       └── seed.py                     # 种子数据脚本（52 商品 + 6 用户）
│
└── frontend/                           # 前端应用
    └── src/
        ├── api/                        # API 封装（商品、购物车、认证、管理、订单）
        ├── components/                 # 组件（SearchBox, CartDrawer, ProductDetailModal...）
        ├── pages/                      # 页面（Login, Register, Checkout, Orders, Admin...）
        ├── hooks/                      # 自定义 Hooks（useDebounce, useInfiniteScroll）
        ├── types/                      # TypeScript 类型定义
        └── styles/                     # 全局样式（暖橙色电商主题）
```

---

## QuickStart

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
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

首次启动会自动：
- 创建数据库表
- 初始化 Elasticsearch 索引
- 生成种子数据（52 商品 + 6 用户 + 图片/参数）
- 同步商品到 Elasticsearch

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
| 测试用户 | 张三/李四/王五/赵六/钱七 | 123456 |

---

## API 概览

| 模块 | 接口 | 说明 |
|------|------|------|
| 商品搜索 | `GET /api/products/search` | 关键词/分类/价格/分页 |
| 商品详情 | `GET /api/products/{id}` | 含图片、参数、评论 |
| 购物车 | `GET/POST/PUT/DELETE /api/cart` | 增删改查 |
| 用户认证 | `POST /api/auth/login` | JWT 登录 |
| 订单系统 | `POST /api/orders/create` | 从购物车创建订单 |
| 管理后台 | `GET/POST/PUT/DELETE /api/admin/*` | 商品、子管理员管理 |
| 交易统计 | `GET /api/orders/stats` | 交易额分析 |

---

## Docker 服务

| 服务 | 镜像 | 端口 | 用途 |
|------|------|------|------|
| PostgreSQL | postgres:15 | 5432 | 主数据库 |
| Elasticsearch | elasticsearch:8.11.0 | 9200 | 全文搜索引擎 |

---

## 关键实现细节

### Elasticsearch 搜索策略

搜索优先使用 Elasticsearch 全文搜索，ES 不可用时自动 fallback 到数据库 LIKE 查询，确保系统韧性。

```python
# product_service.py
async def search(q, category, min_price, max_price, page, size):
    try:
        return await es_service.search_products(...)
    except Exception:
        pass
    # Fallback to database LIKE query
```

### 商品 CRUD 自动同步

商品的创建、更新、删除操作自动同步到 Elasticsearch，保证搜索索引与数据库一致。

### 购物车双标识

购物车支持会话隔离（session_id）和用户关联（user_id），登录后自动合并购物车数据。

---

## 已知限制

1. **支付**：模拟支付流程，无实际支付网关集成
2. **搜索分词**：Elasticsearch 标准分词器对中文支持有限，可安装 IK 分词器插件优化

---

## 许可证

MIT
