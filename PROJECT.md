# 电商商品搜索与筛选平台 - 项目详细文档

> 生成时间：2026-05-17
> 最后更新：2026-05-17（四期已完成）
> 项目状态：已启动运行中

---

## 一、项目概述

本项目是一个电商商品搜索与筛选平台，支持关键词搜索、分类筛选、价格区间筛选、无限滚动加载、购物车管理、商品详情查看、用户认证与权限管理、商品评论系统。项目采用前后端分离架构，前端使用 React + TypeScript，后端使用 FastAPI + SQLite。

### 开发阶段

| 阶段 | 状态 | 功能 |
|------|------|------|
| 一期 | 已完成 | 商品搜索、分类筛选、价格筛选、无限滚动、骨架屏 |
| 二期 | 已完成 | 购物车（增删改查）、商品详情弹窗、视觉优化、Toast 通知 |
| 三期 | 已完成 | 用户认证（JWT）、角色权限、商品图片轮播、性能参数、用户评论、价格bug修复 |
| 四期 | 已完成 | 管理后台（子管理员管理、商品管理、样式、路由）、购物车用户关联 |

### 访问地址

| 服务 | 地址 | 状态 |
|------|------|------|
| 前端页面 | http://localhost:3000 | 运行中 |
| 后端 API | http://localhost:8000 | 运行中 |
| API 文档 | http://localhost:8000/docs | 运行中 |
| 健康检查 | http://localhost:8000/health | 运行中 |

### 预设账号

| 角色 | 用户名 | 密码 | 权限 |
|------|--------|------|------|
| 超级管理员 | yanxulong | 123456 | 所有权限（管理子管理员、商品管理、用户管理） |
| 测试用户 | 张三/李四/王五/赵六/钱七 | 123456 | 普通用户权限（浏览、购物车、评论） |

---

## 二、技术栈

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Python | 3.12 | 运行环境 |
| FastAPI | 0.104.1 | Web 框架 |
| SQLAlchemy (async) | 2.0.23 | ORM |
| aiosqlite | 0.19.0 | 异步 SQLite 驱动 |
| Pydantic | 2.5.2 | 数据验证 |
| uvicorn | 0.24.0 | ASGI 服务器 |
| PyJWT | >=2.8.0 | JWT 令牌生成与验证（三期新增） |
| bcrypt | >=4.1.0 | 密码加密（三期新增） |

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18 | UI 框架 |
| TypeScript | 5.2 | 类型系统 |
| Vite | 5.0 | 构建工具 |
| react-router-dom | latest | 前端路由（三期新增） |
| CSS Variables | - | 样式方案（无 UI 库） |

### 原始设计 vs 实际实现

| 组件 | 原始设计 | 实际实现 | 原因 |
|------|----------|----------|------|
| 数据库 | PostgreSQL 15 | SQLite | 本机无 Docker/PostgreSQL |
| 搜索引擎 | Elasticsearch 8.x | SQLAlchemy LIKE 查询 | 本机无 Docker/Elasticsearch |
| ORM | SQLAlchemy + asyncpg | SQLAlchemy + aiosqlite | 数据库适配 |

---

## 三、项目结构

```
Sub-Agents/
├── PROJECT.md                          # 本文档
├── backend/                            # 后端服务
│   ├── docker-compose.yml              # Docker 配置（备用）
│   ├── requirements.txt                # Python 依赖
│   ├── README.md                       # 后端说明文档
│   ├── ecommerce.db                    # SQLite 数据库文件（运行后生成）
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI 应用入口
│   │   ├── config.py                   # 配置（数据库连接等）
│   │   ├── database.py                 # SQLAlchemy 引擎与会话
│   │   ├── models/
│   │   │   ├── __init__.py             # 导出所有模型
│   │   │   ├── product.py              # Product 数据模型
│   │   │   ├── cart.py                 # CartItem 数据模型
│   │   │   ├── user.py                 # User 数据模型（三期新增）
│   │   │   ├── product_image.py        # ProductImage 数据模型（三期新增）
│   │   │   ├── product_spec.py         # ProductSpec 数据模型（三期新增）
│   │   │   └── review.py              # Review 数据模型（三期新增）
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── product.py              # 商品 Pydantic 模型
│   │   │   ├── cart.py                 # 购物车 Pydantic 模型
│   │   │   └── product_detail.py       # 图片/参数/评论 Pydantic 模型（三期新增）
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── elasticsearch_service.py # ES 服务（备用，当前未使用）
│   │   │   ├── product_service.py       # 商品搜索业务逻辑
│   │   │   └── cart_service.py          # 购物车业务逻辑
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── products.py              # 商品 API 路由
│   │   │   ├── cart.py                  # 购物车 API 路由
│   │   │   ├── auth.py                  # 认证 API 路由（三期新增）
│   │   │   ├── admin.py                 # 管理员 API 路由（三期新增）
│   │   │   └── product_detail.py        # 商品扩展数据路由（三期新增）
│   │   ├── utils/
│   │   │   ├── __init__.py
│   │   │   └── auth.py                  # JWT + bcrypt 工具（三期新增）
│   │   └── seed.py                      # 数据种子脚本
│   └── tests/
│       ├── __init__.py
│       └── test_search.py               # 单元测试
│
└── frontend/                           # 前端应用
    ├── index.html                      # HTML 入口
    ├── package.json                    # npm 依赖
    ├── package-lock.json               # 依赖锁定
    ├── tsconfig.json                   # TypeScript 配置
    ├── tsconfig.node.json              # Node TypeScript 配置
    ├── vite.config.ts                  # Vite 配置（含 API 代理）
    └── src/
        ├── main.tsx                    # React 入口（含 BrowserRouter）
        ├── App.tsx                     # 主应用组件（路由 + 认证状态）
        ├── types/
        │   ├── product.ts             # 商品类型定义
        │   ├── cart.ts                # 购物车类型定义
        │   ├── user.ts                # 用户类型定义（三期新增）
        │   └── productDetail.ts       # 图片/参数/评论类型（三期新增）
        ├── api/
        │   ├── productApi.ts          # 商品 API 封装
        │   ├── cartApi.ts             # 购物车 + 商品详情 API 封装
        │   ├── authApi.ts             # 认证 API 封装（三期新增）
        │   ├── productDetailApi.ts    # 图片/参数/评论 API（三期新增）
        │   └── adminApi.ts           # 管理后台 API 封装（四期新增）
        ├── hooks/
        │   ├── useDebounce.ts         # 防抖 Hook（300ms）
        │   └── useInfiniteScroll.ts   # 无限滚动 Hook
        ├── pages/
        │   ├── Login.tsx              # 登录页面（三期新增）
        │   ├── Register.tsx           # 注册页面（三期新增）
        │   └── AdminSubAdmins.tsx    # 子管理员管理页面（四期新增）
        ├── components/
        │   ├── SearchBox.tsx          # 搜索框组件
        │   ├── FilterPanel.tsx        # 筛选面板组件
        │   ├── ProductCard.tsx        # 商品卡片组件
        │   ├── ProductList.tsx        # 商品列表组件
        │   ├── SkeletonCard.tsx       # 骨架屏组件
        │   ├── EmptyState.tsx         # 空状态组件
        │   ├── ErrorState.tsx         # 错误状态组件
        │   ├── CartDrawer.tsx         # 购物车侧边栏抽屉
        │   ├── ProductDetailModal.tsx # 商品详情弹窗（三期大幅增强）
        │   ├── Toast.tsx             # Toast 通知组件
        │   ├── ProtectedRoute.tsx    # 路由守卫（三期新增）
        │   ├── ImageCarousel.tsx     # 图片轮播组件（三期新增）
        │   └── StarRating.tsx        # 星级评分组件（三期新增）
        └── styles/
            └── index.css              # 全局样式（暖橙色电商主题）
```

---

## 四、后端详细设计

### 4.1 数据模型

#### Product 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 商品 ID |
| name | String(200) | 商品名称 |
| category | String(50) | 商品分类 |
| price | Float | 价格 |
| image_url | String(500), nullable | 图片链接（渐变色值） |
| description | Text | 商品描述 |
| stock | Integer, default=100 | 库存数量 |
| created_at | DateTime | 创建时间 |

#### CartItem 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 购物车记录 ID |
| product_id | Integer (FK → products.id) | 关联商品 |
| quantity | Integer, default=1 | 数量 |
| session_id | String(64), indexed | 会话标识（前端生成 UUID） |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

#### User 表（三期新增）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 用户 ID |
| username | String(50), unique, index | 用户名 |
| password_hash | String(128) | 密码哈希（bcrypt） |
| role | String(20), default="user" | 角色：super_admin / sub_admin / user |
| email | String(100), nullable | 邮箱 |
| phone | String(20), nullable | 手机号 |
| avatar_url | String(500), nullable | 头像 URL |
| created_at | DateTime | 创建时间 |
| created_by | Integer (FK → users.id), nullable | 创建者 ID |
| is_active | Boolean, default=True | 是否启用 |

#### ProductImage 表（三期新增）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 图片 ID |
| product_id | Integer (FK → products.id) | 关联商品 |
| image_url | String(500) | 图片 URL（渐变色值） |
| is_primary | Boolean, default=False | 是否主图 |
| sort_order | Integer, default=0 | 排序 |

#### ProductSpec 表（三期新增）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 参数 ID |
| product_id | Integer (FK → products.id) | 关联商品 |
| spec_name | String(100) | 参数名（如"品牌"、"型号"） |
| spec_value | String(500) | 参数值 |
| sort_order | Integer, default=0 | 排序 |

#### Review 表（三期新增）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer (PK, 自增) | 评论 ID |
| product_id | Integer (FK → products.id) | 关联商品 |
| user_id | Integer (FK → users.id) | 评论用户 |
| rating | Integer | 评分（1-5星） |
| content | Text | 评论内容 |
| images | Text, nullable | 图片列表（JSON 格式） |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

### 4.2 API 接口

#### 商品相关

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/products/search` | GET | 商品搜索（关键词/分类/价格/分页） |
| `/api/products/{id}` | GET | 商品详情（含库存信息） |
| `/api/products/{id}/images` | GET | 获取商品图片列表（三期新增） |
| `/api/products/{id}/specs` | GET | 获取商品参数列表（三期新增） |
| `/api/products/{id}/reviews` | GET | 获取商品评论列表（三期新增，分页） |
| `/api/products/{id}/reviews` | POST | 发表评论（三期新增，需登录） |

#### 认证相关（三期新增）

| 接口 | 方法 | 权限 | 说明 |
|------|------|------|------|
| `/api/auth/register` | POST | 公开 | 普通用户注册 |
| `/api/auth/login` | POST | 公开 | 登录（返回 JWT token） |
| `/api/auth/logout` | POST | 公开 | 登出 |
| `/api/auth/me` | GET | 已登录 | 获取当前用户信息 |

#### 管理员相关（三期新增 + 四期扩展）

| 接口 | 方法 | 权限 | 说明 |
|------|------|------|------|
| `/api/admin/users` | GET | 子管理员+ | 获取用户列表 |
| `/api/admin/users/{id}` | DELETE | 子管理员+ | 禁用用户 |
| `/api/admin/sub-admins` | GET | 仅超级管理员 | 获取子管理员列表（四期） |
| `/api/admin/sub-admins` | POST | 仅超级管理员 | 创建子管理员 |
| `/api/admin/sub-admins/{id}` | PUT | 仅超级管理员 | 更新子管理员（四期） |
| `/api/admin/sub-admins/{id}` | DELETE | 仅超级管理员 | 移除子管理员 |
| `/api/admin/products` | GET | 子管理员+ | 获取商品列表（四期） |
| `/api/admin/products` | POST | 子管理员+ | 创建商品（四期） |
| `/api/admin/products/{id}` | PUT | 子管理员+ | 更新商品（四期） |
| `/api/admin/products/{id}` | DELETE | 子管理员+ | 删除商品（四期） |
| `/api/admin/products/{id}/images` | POST | 子管理员+ | 添加商品图片 |
| `/api/admin/products/{id}/specs` | POST | 子管理员+ | 添加商品参数 |

#### 认证机制

- **令牌类型**：JWT（JSON Web Token）
- **密钥**：`ecommerce-secret-key-2026`
- **过期时间**：7 天
- **传递方式**：HTTP Header `Authorization: Bearer <token>`
- **密码加密**：bcrypt，盐值轮数 10

### 4.3 种子数据

共 **52 个商品**，分布在 5 个分类，每个商品包含随机库存（10-200）：

| 分类 | 商品数量 | 示例商品 |
|------|----------|----------|
| 数码配件 | 12 | 无线蓝牙耳机、便携充电宝、降噪耳罩、USB-C数据线、无线充电器 |
| 电脑外设 | 12 | 机械键盘、无线鼠标、游戏鼠标、摄像头、电竞耳机 |
| 智能穿戴 | 10 | 智能手表、智能手环、儿童手表、智能戒指、智能眼镜 |
| 智能家居 | 10 | 智能台灯、智能门锁、扫地机器人、空气净化器、智能门铃 |
| 手机通讯 | 8 | 5G手机壳、手机散热器、手机镜头套装、手机三脚架、手机防水袋 |

**三期扩展数据：**

| 数据类型 | 数量 | 说明 |
|----------|------|------|
| 用户 | 6 | 1 超级管理员 + 5 测试用户 |
| 商品图片 | 218 | 每个商品 3-5 张渐变色图片 |
| 商品参数 | 323 | 每个商品 5-8 个参数（品牌、型号、颜色等） |
| 用户评论 | 779 | 每个商品 10-20 条评论（含星级评分） |

---

## 五、前端详细设计

### 5.1 组件架构

```
App.tsx（路由 + 认证状态管理）
├── Routes
│   ├── "/" → ShopPage（商品搜索主页）
│   │   ├── navbar（Logo + 购物车 + 登录/用户信息）
│   │   ├── SearchBox（搜索框，防抖 300ms）
│   │   ├── FilterPanel（分类 + 价格筛选）
│   │   ├── ProductList（商品网格 + 无限滚动）
│   │   │   └── ProductCard[]（商品卡片）
│   │   ├── CartDrawer（购物车侧边栏）
│   │   ├── ProductDetailModal（商品详情弹窗）
│   │   │   ├── ImageCarousel（图片轮播）
│   │   │   ├── 商品信息（名称/价格/库存/数量选择）
│   │   │   ├── Tabs（商品参数 / 用户评价）
│   │   │   ├── SpecsTable（参数表格）
│   │   │   ├── ReviewsList（评论列表 + 加载更多）
│   │   │   └── ReviewForm（发表评论，需登录）
│   │   └── Toast（通知提示）
│   ├── "/login" → Login（登录页面）
│   ├── "/register" → Register（注册页面）
│   └── "/admin" → ProtectedRoute → AdminDashboard
└── 认证状态（user, token, isAuthenticated）
```

### 5.2 核心功能

| 功能 | 实现方式 | 说明 |
|------|----------|------|
| 搜索防抖 | `useDebounce` Hook | 300ms 延迟，停止输入后触发搜索 |
| 无限滚动 | `useInfiniteScroll` Hook | IntersectionObserver，200px 预加载距离 |
| 加载状态 | SkeletonCard 组件 | shimmer 动画骨架屏 |
| 空状态 | EmptyState 组件 | 无结果时显示提示 |
| 错误重试 | ErrorState 组件 | 显示错误信息 + 重试按钮 |
| 购物车 | CartDrawer 组件 | 右侧滑出抽屉，增删改查 |
| 商品详情 | ProductDetailModal | 弹窗含图片轮播、参数、评论 |
| Toast 通知 | Toast 组件 | 右上角弹出，2秒自动消失 |
| 会话隔离 | localStorage UUID | 前端生成 session_id，购物车按会话隔离 |
| 响应式布局 | CSS Grid | 4列 → 3列 → 2列 → 1列 自适应 |
| 用户认证 | JWT + localStorage | 登录后存储 token，自动验证（三期新增） |
| 路由守卫 | ProtectedRoute | 未登录跳转登录页，角色权限控制（三期新增） |
| 图片轮播 | ImageCarousel | 左右箭头 + 底部圆点指示器（三期新增） |
| 星级评分 | StarRating | 显示/输入模式，支持 1-5 星（三期新增） |

### 5.3 视觉设计

| 元素 | 设计 |
|------|------|
| 主色调 | 暖橙色 `#ff6b35`（电商购物氛围） |
| 导航栏 | 橙色渐变背景 + 白色文字 + 毛玻璃购物车按钮 + 用户信息/登录按钮 |
| 商品卡片 | 悬停上移 6px + 阴影加深 + 按钮浮现动画 |
| 价格 | 红色 `#ef4444` + 大字号 + ¥ 前缀（CSS ::before） |
| 分类标签 | 橙色胶囊形状 |
| 购物车角标 | 红色圆形 + 弹出动画 + 99+ 溢出处理 |
| Toast | 绿色成功/红色错误 + 右上角滑入动画 |
| 遮罩层 | 半透明 + backdrop-filter 毛玻璃效果 |
| 登录/注册页 | 居中卡片式设计 + 暖橙色主题（三期新增） |
| 商品详情弹窗 | 800px 宽 + 左右两列布局（三期优化） |
| 图片轮播 | 左右箭头 + 底部圆点 + 渐变背景（三期新增） |
| 评论区域 | 用户头像（首字母）+ 星级 + 内容 + 时间（三期新增） |
| 角色徽章 | 金色"管理员" / 半透"子管理员"标签（三期新增） |

### 5.4 API 代理

Vite 配置了代理，前端 `/api` 请求自动转发到后端 `http://localhost:8000`：

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
},
```

### 5.5 TypeScript 类型

```typescript
// types/product.ts
interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  description: string;
}

interface ProductDetail extends Product {
  stock: number;
  created_at: string | null;
}

// types/user.ts（三期新增）
interface User {
  id: number;
  username: string;
  role: 'super_admin' | 'sub_admin' | 'user';
  email?: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
}

// types/productDetail.ts（三期新增）
interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
}

interface ProductSpec {
  id: number;
  product_id: number;
  spec_name: string;
  spec_value: string;
  sort_order: number;
}

interface Review {
  id: number;
  product_id: number;
  user_id: number;
  username: string;
  rating: number;
  content: string;
  images?: string;
  created_at: string;
}
```

---

## 六、运行与启动

### 快速启动（当前已运行）

```bash
# 后端（已在 8000 端口运行）
cd backend
pip install -r requirements.txt
python -m app.seed          # 初始化数据（仅首次）
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 前端（已在 3000 端口运行）
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

### 使用 Docker 启动（原始设计）

```bash
cd backend
docker-compose up -d         # 启动 PostgreSQL + Elasticsearch
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

---

## 七、文件清单

### 后端文件（30 个）

| 文件 | 说明 |
|------|------|
| `backend/docker-compose.yml` | Docker 编排配置（PostgreSQL + ES） |
| `backend/requirements.txt` | Python 依赖清单（含 PyJWT, bcrypt） |
| `backend/README.md` | 后端说明文档 |
| `backend/app/__init__.py` | 包初始化 |
| `backend/app/main.py` | FastAPI 应用入口、CORS、路由注册、启动种子 |
| `backend/app/config.py` | 配置（数据库连接 URL） |
| `backend/app/database.py` | SQLAlchemy 异步引擎与会话工厂 |
| `backend/app/models/__init__.py` | Models 包初始化（导出所有模型） |
| `backend/app/models/product.py` | Product ORM 模型 |
| `backend/app/models/cart.py` | CartItem ORM 模型 |
| `backend/app/models/user.py` | User ORM 模型（三期） |
| `backend/app/models/product_image.py` | ProductImage ORM 模型（三期） |
| `backend/app/models/product_spec.py` | ProductSpec ORM 模型（三期） |
| `backend/app/models/review.py` | Review ORM 模型（三期） |
| `backend/app/schemas/__init__.py` | Schemas 包初始化 |
| `backend/app/schemas/product.py` | 商品 Pydantic 模型 |
| `backend/app/schemas/cart.py` | 购物车 Pydantic 模型 |
| `backend/app/schemas/product_detail.py` | 图片/参数/评论 Pydantic 模型（三期） |
| `backend/app/services/__init__.py` | Services 包初始化 |
| `backend/app/services/elasticsearch_service.py` | ES 服务（备用，当前未使用） |
| `backend/app/services/product_service.py` | 商品搜索 + 详情业务逻辑 |
| `backend/app/services/cart_service.py` | 购物车业务逻辑 |
| `backend/app/routers/__init__.py` | Routers 包初始化 |
| `backend/app/routers/products.py` | 商品 API 路由 |
| `backend/app/routers/cart.py` | 购物车 API 路由 |
| `backend/app/routers/auth.py` | 认证 API 路由（三期） |
| `backend/app/routers/admin.py` | 管理员 API 路由（三期） |
| `backend/app/routers/product_detail.py` | 商品扩展数据路由（三期） |
| `backend/app/utils/__init__.py` | Utils 包初始化 |
| `backend/app/utils/auth.py` | JWT + bcrypt 工具函数（三期） |
| `backend/app/seed.py` | 种子数据脚本（52 商品 + 6 用户 + 图片/参数/评论） |

### 前端文件（35 个）

| 文件 | 说明 |
|------|------|
| `frontend/index.html` | HTML 入口 |
| `frontend/package.json` | npm 依赖与脚本（含 react-router-dom） |
| `frontend/package-lock.json` | 依赖锁定文件 |
| `frontend/tsconfig.json` | TypeScript 配置 |
| `frontend/tsconfig.node.json` | Node TypeScript 配置 |
| `frontend/vite.config.ts` | Vite 构建与代理配置 |
| `frontend/src/main.tsx` | React 应用入口（含 BrowserRouter） |
| `frontend/src/App.tsx` | 主应用组件（路由 + 认证状态） |
| `frontend/src/types/product.ts` | 商品类型定义 |
| `frontend/src/types/cart.ts` | 购物车类型定义 |
| `frontend/src/types/user.ts` | 用户类型定义（三期） |
| `frontend/src/types/productDetail.ts` | 图片/参数/评论类型（三期） |
| `frontend/src/api/productApi.ts` | 商品搜索 API 封装 |
| `frontend/src/api/cartApi.ts` | 购物车 + 商品详情 API 封装 |
| `frontend/src/api/authApi.ts` | 认证 API 封装（三期） |
| `frontend/src/api/productDetailApi.ts` | 图片/参数/评论 API（三期） |
| `frontend/src/api/adminApi.ts` | 管理后台 API 封装（四期） |
| `frontend/src/hooks/useDebounce.ts` | 防抖 Hook（300ms） |
| `frontend/src/hooks/useInfiniteScroll.ts` | 无限滚动 Hook |
| `frontend/src/pages/Login.tsx` | 登录页面（三期） |
| `frontend/src/pages/Register.tsx` | 注册页面（三期） |
| `frontend/src/pages/AdminSubAdmins.tsx` | 子管理员管理页面（四期） |
| `frontend/src/components/SearchBox.tsx` | 搜索框组件 |
| `frontend/src/components/FilterPanel.tsx` | 筛选面板组件 |
| `frontend/src/components/ProductCard.tsx` | 商品卡片组件 |
| `frontend/src/components/ProductList.tsx` | 商品列表组件 |
| `frontend/src/components/SkeletonCard.tsx` | 骨架屏组件 |
| `frontend/src/components/EmptyState.tsx` | 空状态提示 |
| `frontend/src/components/ErrorState.tsx` | 错误状态 + 重试按钮 |
| `frontend/src/components/CartDrawer.tsx` | 购物车侧边栏抽屉 |
| `frontend/src/components/ProductDetailModal.tsx` | 商品详情弹窗（三期大幅增强） |
| `frontend/src/components/Toast.tsx` | Toast 通知组件 |
| `frontend/src/components/ProtectedRoute.tsx` | 路由守卫（三期） |
| `frontend/src/components/ImageCarousel.tsx` | 图片轮播组件（三期） |
| `frontend/src/components/StarRating.tsx` | 星级评分组件（三期） |
| `frontend/src/styles/index.css` | 全局样式（暖橙色主题 + 三期新增样式） |

---

## 八、接口对齐验证

### 商品搜索接口

| 验证项 | 后端实现 | 前端期望 | 结果 |
|--------|----------|----------|------|
| 请求参数 q | `q: str \| None` | `q?: string` | 一致 |
| 请求参数 category | `category: str \| None` | `category?: string` | 一致 |
| 请求参数 min_price | `min_price: float \| None` | `min_price?: number` | 一致 |
| 请求参数 max_price | `max_price: float \| None` | `max_price?: number` | 一致 |
| 请求参数 page | `page: int = 1` | `page?: number` | 一致 |
| 请求参数 size | `size: int = 20` | `size?: number` | 一致 |
| 响应 code | `code: 200` | `code: number` | 一致 |
| 响应 items | `list[ProductItem]` | `Product[]` | 一致 |

### 认证接口（三期新增）

| 验证项 | 后端实现 | 前端期望 | 结果 |
|--------|----------|----------|------|
| POST /auth/login 请求 | `{username, password}` | `LoginRequest` | 一致 |
| POST /auth/login 响应 | `{token, user}` | `AuthResponse` | 一致 |
| GET /auth/me Header | `Authorization: Bearer` | `Bearer ${token}` | 一致 |
| GET /auth/me 响应 | `{id, username, role, ...}` | `User` | 一致 |

### 商品扩展接口（三期新增）

| 验证项 | 后端实现 | 前端期望 | 结果 |
|--------|----------|----------|------|
| GET /products/{id}/images | `List[ProductImageItem]` | `ProductImage[]` | 一致 |
| GET /products/{id}/specs | `List[ProductSpecItem]` | `ProductSpec[]` | 一致 |
| GET /products/{id}/reviews | `{items, total, page, size}` | `ReviewListResponse` | 一致 |
| POST /products/{id}/reviews | `{rating, content}` | `ReviewCreateRequest` | 一致 |

---

## 九、验收清单

### 一期 & 二期功能

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 关键词搜索 | 输入关键词，商品列表实时过滤 | 已通过 |
| 分类筛选 | 选择分类，显示对应商品 | 已通过 |
| 价格筛选 | 输入最低/最高价，筛选结果正确 | 已通过 |
| 无限滚动 | 滚动到底部自动加载下一页 | 已通过 |
| 骨架屏 | 加载时显示 shimmer 动画占位 | 已通过 |
| 加入购物车 | 点击按钮，角标 +1，Toast 提示 | 已通过 |
| 购物车查看 | 点击购物车图标，侧边栏滑出 | 已通过 |
| 修改数量 | 增减数量，小计和总价实时变化 | 已通过 |
| 删除商品 | 删除后购物车更新 | 已通过 |
| 商品详情 | 点击卡片，弹窗显示完整信息 + 库存 | 已通过 |
| 视觉优化 | 暖橙色主题，卡片悬停效果，电商氛围 | 已通过 |
| 响应式 | 手机/平板/电脑显示正常 | 已通过 |
| Toast 通知 | 成功绿色/失败红色，2秒自动消失 | 已通过 |
| 购物车持久化 | 刷新页面购物车不丢失（session_id） | 已通过 |

### 三期功能

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 主管理员登录 | yanxulong/123456 可登录，返回 JWT token | 已通过 |
| 普通用户注册 | 新用户可注册，注册后可登录 | 已通过 |
| 权限控制 | 未登录用户无法发表评论 | 已通过 |
| 商品图片轮播 | 详情页显示多张图片，可左右切换 | 已通过 |
| 性能参数 | 详情页显示参数表格（Key-Value） | 已通过 |
| 评论列表 | 显示已有评论（用户名、评分、内容、时间） | 已通过 |
| 发表评论 | 已登录用户可发表评分 + 文字评论 | 已通过 |
| 价格显示 | 商品卡片和详情页价格只有一个 ¥ | 已通过 |
| 导航栏认证 | 未登录显示登录/注册，已登录显示用户名+退出 | 已通过 |

### 四期功能

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 管理后台布局 | AdminLayout 组件，侧边栏导航 | 已完成 |
| 子管理员管理 | 创建、编辑、删除、启用/禁用子管理员 | 已完成 |
| 管理 API 封装 | adminApi.ts 封装所有管理接口 | 已完成 |
| 商品管理页面 | 商品 CRUD、图片、参数管理 | 已完成 |
| 管理页面样式 | 统一的管理后台样式 | 已完成 |
| 路由集成 | App.tsx 添加管理路由 | 已完成 |
| 购物车用户关联 | JWT认证、session_id双标识、登录合并购物车 | 已完成 |
| 数据库迁移 | cart_items表添加user_id字段、索引优化 | 已完成 |

---

## 十、已知限制与后续优化

### 当前限制

1. **数据库**：使用 SQLite 替代 PostgreSQL，不支持高并发写入
2. **搜索**：使用 SQL LIKE 替代 Elasticsearch，无分词、无相关性排序
3. **图片**：使用渐变色值替代真实图片 URL
4. **支付**：结算按钮仅弹出提示，无实际支付流程

### 后续优化建议

1. 部署 PostgreSQL + Elasticsearch 以获得更好的搜索性能
2. 添加商品图片上传与 CDN 集成
3. 接入支付系统（支付宝/微信支付）
4. 添加商品排序功能（价格升降序、销量排序）
5. 添加搜索历史与热门搜索
6. 添加订单管理功能
7. 添加个人中心页面（修改信息、查看订单）
8. 添加 E2E 测试
9. 添加商品收藏功能
