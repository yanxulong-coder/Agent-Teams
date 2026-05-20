# 电商商品搜索与筛选平台 - 项目详细文档

> 生成时间：2026-05-17
> 最后更新：2026-05-20（十六期深度修复与沉浸式UI升级完成）
> 项目状态：已启动运行中

---

## 一、项目概述

本项目是一个电商商品搜索与筛选平台，支持关键词搜索、分类筛选、价格区间筛选、无限滚动加载、购物车管理、商品详情查看、用户认证与权限管理、商品评论系统。项目采用前后端分离架构，前端使用 React + TypeScript，后端使用 FastAPI + PostgreSQL + Elasticsearch。

### 开发阶段

| 阶段 | 状态 | 功能 |
|------|------|------|
| 一期 | 已完成 | 商品搜索、分类筛选、价格筛选、无限滚动、骨架屏 |
| 二期 | 已完成 | 购物车（增删改查）、商品详情弹窗、视觉优化、Toast 通知 |
| 三期 | 已完成 | 用户认证（JWT）、角色权限、商品图片轮播、性能参数、用户评论、价格bug修复 |
| 四期 | 已完成 | 管理后台（子管理员管理、商品管理、样式、路由）、购物车用户关联 |
| 五期 | 已完成 | 购物车状态管理修复、后端API验证、前后端功能联调 |
| 六期 | 已完成 | 管理后台弹窗修复、导航栏遮挡修复 |
| 七期 | 已完成 | 清空预设评论、管理员登录跳转优化 |
| 八期 | 已完成 | 弹窗加宽、购物车角标、图片上传、商品编辑优化、真实图片 |
| 九期 | 已完成 | 弹窗进一步加宽、图片预览功能、数据同步修复、子管理员ID显示优化 |
| 十期 | 已完成 | 弹窗深度修复、图片显示修复、子管理员删除修复、全面测试 |
| 十一期 | 已完成 | 订单结算系统、交易额分析、购物车图片显示 |
| 十二期 | 已完成 | PostgreSQL 迁移、Elasticsearch 搜索集成、Docker 环境配置 |
| 十三期 | 已完成 | 订单系统修复、交易统计修复、前端Token修复、支付弹窗 |
| 十四期 | 已完成 | 交易分析增强（月/年交易额、商品购买率、复购率）、交易分析UI优化 |
| 十五期 | 已完成 | 交易分析数据修复、UI美化（动态渐变背景、毛玻璃效果、动画增强） |
| 十六期 | 已完成 | 统计API路径修复、首页全屏Hero动画、商品滚动渐现效果 |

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
| asyncpg | >=0.29.0 | 异步 PostgreSQL 驱动 |
| elasticsearch[async] | >=8.11.0,<9.0.0 | Elasticsearch 异步客户端 |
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
| 数据库 | PostgreSQL 15 | PostgreSQL 15 | 十二期迁移完成 |
| 搜索引擎 | Elasticsearch 8.x | Elasticsearch 8.11.0 | 十二期迁移完成 |
| ORM | SQLAlchemy + asyncpg | SQLAlchemy + asyncpg | 十二期迁移完成 |

---

## 三、项目结构

```
Sub-Agents/
├── PROJECT.md                          # 本文档
├── backend/                            # 后端服务
│   ├── docker-compose.yml              # Docker 配置（PostgreSQL + Elasticsearch）
│   ├── requirements.txt                # Python 依赖
│   ├── README.md                       # 后端说明文档
│   ├── .env                            # 环境变量配置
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
│   │   │   ├── review.py              # Review 数据模型（三期新增）
│   │   │   └── order.py               # Order/OrderItem 数据模型（十一期新增）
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
│   │   │   ├── product_detail.py        # 商品扩展数据路由（三期新增）
│   │   │   └── order.py                 # 订单 API 路由（十一期新增）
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
        │   ├── adminApi.ts           # 管理后台 API 封装（四期新增）
        │   └── orderApi.ts           # 订单 API 封装（十一期新增）
        ├── hooks/
        │   ├── useDebounce.ts         # 防抖 Hook（300ms）
        │   └── useInfiniteScroll.ts   # 无限滚动 Hook
        ├── pages/
        │   ├── Login.tsx              # 登录页面（三期新增）
        │   ├── Register.tsx           # 注册页面（三期新增）
        │   ├── AdminSubAdmins.tsx    # 子管理员管理页面（四期新增）
        │   ├── Checkout.tsx           # 结算页面（十一期新增）
        │   ├── Orders.tsx             # 订单列表页面（十一期新增）
        │   └── AdminTransactions.tsx  # 交易分析页面（十一期新增）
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
| `/api/admin/products/{id}/images` | GET | 子管理员+ | 获取商品图片列表（八期） |
| `/api/admin/products/{id}/images/{image_id}` | DELETE | 子管理员+ | 删除商品图片 |
| `/api/admin/products/{id}/specs` | POST | 子管理员+ | 添加商品参数 |
| `/api/admin/products/{id}/specs` | GET | 子管理员+ | 获取商品参数列表（八期） |
| `/api/admin/products/{id}/specs/{spec_id}` | PUT | 子管理员+ | 更新商品参数 |
| `/api/admin/products/{id}/specs/{spec_id}` | DELETE | 子管理员+ | 删除商品参数 |
| `/api/admin/products/{id}/upload-image` | POST | 子管理员+ | 上传商品图片文件（八期） |

#### 订单相关（十一期新增，十三期修复）

| 接口 | 方法 | 权限 | 说明 |
|------|------|------|------|
| `/api/orders/create` | POST | 已登录 | 从购物车创建订单 |
| `/api/orders/list` | GET | 已登录 | 获取用户订单列表 |
| `/api/orders/{id}/pay` | POST | 已登录 | 模拟支付订单 |
| `/api/orders/{id}/cancel` | POST | 已登录 | 取消订单 |
| `/api/orders/stats` | GET | 管理员+ | 获取交易统计数据 |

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
| 商品图片 | 218 | 每个商品 3-5 张真实占位图片（八期更新） |
| 商品参数 | 323 | 每个商品 5-8 个参数（品牌、型号、颜色等） |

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
# 1. 启动 Docker 服务（PostgreSQL + Elasticsearch）
cd backend
docker-compose up -d

# 2. 安装依赖
pip install -r requirements.txt

# 3. 初始化数据（仅首次）
python -m app.seed

# 4. 启动后端
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 5. 启动前端
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

### Docker 服务

| 服务 | 镜像 | 端口 | 用途 |
|------|------|------|------|
| PostgreSQL | postgres:15 | 5432 | 主数据库 |
| Elasticsearch | elasticsearch:8.11.0 | 9200 | 全文搜索引擎 |

### 环境变量配置

创建 `backend/.env` 文件：

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ecommerce
ELASTICSEARCH_URL=http://localhost:9200
ES_INDEX_NAME=products
```

---

## 七、文件清单

### 后端文件（33 个）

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
| `backend/app/models/order.py` | Order/OrderItem ORM 模型（十一期） |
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
| `backend/app/routers/admin_products.py` | 商品管理 API 路由（四期） |
| `backend/app/routers/product_detail.py` | 商品扩展数据路由（三期） |
| `backend/app/routers/order.py` | 订单 API 路由（十一期，十三期修复） |
| `backend/app/utils/__init__.py` | Utils 包初始化 |
| `backend/app/utils/auth.py` | JWT + bcrypt 工具函数（三期） |
| `backend/app/seed.py` | 种子数据脚本（52 商品 + 6 用户 + 图片/参数/评论） |

### 前端文件（41 个）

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
| `frontend/src/api/orderApi.ts` | 订单 API 封装（十一期，十三期修复） |
| `frontend/src/hooks/useDebounce.ts` | 防抖 Hook（300ms） |
| `frontend/src/hooks/useInfiniteScroll.ts` | 无限滚动 Hook |
| `frontend/src/pages/Login.tsx` | 登录页面（三期） |
| `frontend/src/pages/Register.tsx` | 注册页面（三期） |
| `frontend/src/pages/AdminSubAdmins.tsx` | 子管理员管理页面（四期） |
| `frontend/src/pages/AdminProducts.tsx` | 商品管理页面（四期） |
| `frontend/src/pages/Checkout.tsx` | 结算页面（十一期，十三期添加支付弹窗） |
| `frontend/src/pages/Orders.tsx` | 订单列表页面（十一期） |
| `frontend/src/pages/AdminTransactions.tsx` | 交易分析页面（十一期，十三期添加错误处理） |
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
| `frontend/src/components/AdminLayout.tsx` | 管理后台布局组件（四期） |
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

### 五期修复

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 购物车打开 | 点击购物车图标，侧边栏正常弹出 | 已通过 |
| 购物车显示 | 正确显示商品名称、价格、数量、小计 | 已通过 |
| 购物车总价 | 底部显示所有商品合计金额 | 已通过 |
| 创建子管理员 | 点击创建按钮弹出表单，提交后列表更新 | 已通过 |
| 编辑子管理员 | 点击编辑按钮弹出表单，提交后列表更新 | 已通过 |
| 删除子管理员 | 点击删除按钮确认后，列表更新 | 已通过 |
| 创建商品 | 点击创建商品按钮弹出表单，提交后列表更新 | 已通过 |
| 编辑商品 | 点击编辑按钮弹出表单，提交后列表更新 | 已通过 |
| 删除商品 | 点击删除按钮确认后，列表更新 | 已通过 |

### 六期修复

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 创建子管理员弹窗 | 点击创建按钮，弹窗正常显示 | 已通过 |
| 编辑子管理员弹窗 | 点击编辑按钮，弹窗正常显示 | 已通过 |
| 创建商品弹窗 | 点击创建商品按钮，弹窗正常显示 | 已通过 |
| 编辑商品弹窗 | 点击编辑按钮，弹窗正常显示 | 已通过 |
| 管理后台布局 | 所有文字完整可见，不被导航栏遮挡 | 已通过 |

**修复内容：**
- 问题1（弹窗不显示）：CSS 冲突导致管理后台弹窗 `opacity: 0; visibility: hidden`，给弹窗添加 `open` 类解决
- 问题2（文字被遮挡）：`.admin-layout` 缺少 `margin-top: 64px`，添加后修复

**修改文件：**
- `frontend/src/styles/index.css` - 修复 `.admin-layout` 和 `.modal-overlay` 样式
- `frontend/src/pages/AdminSubAdmins.tsx` - 弹窗添加 `open` 类
- `frontend/src/pages/AdminProducts.tsx` - 弹窗添加 `open` 类

### 七期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 清空预设评论 | 商品详情页不再显示写死的预设评论 | 已通过 |
| 发表评论 | 登录后可以发表评论，评论正常显示 | 已通过 |
| 管理员登录跳转 | 主管理员登录后直接进入管理后台 | 已通过 |
| 子管理员登录跳转 | 子管理员登录后直接进入管理后台 | 已通过 |
| 普通用户登录跳转 | 普通用户登录后进入商品首页 | 已通过 |

**优化内容：**
- 清空数据库中 781 条预设评论，评论由用户真实发表
- 修改 `seed.py` 移除评论生成代码
- 修改 `Login.tsx` 根据用户角色跳转到不同页面

**修改文件：**
- `backend/app/seed.py` - 移除评论生成代码
- `frontend/src/pages/Login.tsx` - 登录跳转逻辑优化

### 八期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 商品详情弹窗加宽 | 弹窗宽度从800px增至1000px | 已通过 |
| 购物车角标实时更新 | 添加商品后角标数字立即更新 | 已通过 |
| 图片上传功能 | 支持上传真实商品图片文件 | 已通过 |
| 编辑模式显示现有信息 | 编辑商品时加载现有图片和参数 | 已通过 |
| 创建商品完整流程 | 创建商品后可添加图片和参数 | 已通过 |
| 真实商品图片 | 种子数据使用真实占位图片 | 已通过 |

**优化内容：**
1. 商品详情弹窗宽度从800px增加到1000px，提升阅读体验
2. 购物车状态提升到App组件，实现角标实时更新
3. 后端添加图片上传接口 `POST /api/admin/products/{id}/upload-image`
4. 后端添加获取商品图片和参数接口
5. 前端AdminProducts页面支持文件上传UI
6. 编辑商品时自动加载现有图片和参数
7. 种子数据使用picsum.photos真实占位图片替代渐变色

**修改文件：**
- `frontend/src/App.tsx` - 购物车状态提升，角标显示
- `frontend/src/styles/index.css` - 弹窗宽度、图片预览样式
- `frontend/src/api/adminApi.ts` - 添加图片上传、获取图片/参数API
- `frontend/src/pages/AdminProducts.tsx` - 图片上传UI、编辑模式优化
- `backend/app/routers/admin_products.py` - 图片上传接口、获取图片/参数接口
- `backend/app/main.py` - 静态文件服务
- `backend/app/seed.py` - 真实图片URL

### 九期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 商品详情弹窗加宽 | 弹窗宽度从1000px增至1100px，无需左右滑动 | 已通过 |
| 图片预览功能 | 选择图片后立即显示预览，支持删除 | 已通过 |
| 数据同步修复 | 管理员编辑后用户端正确显示最新数据 | 已通过 |
| 子管理员ID显示 | 表格显示序号而非数据库ID | 已通过 |

**优化内容：**
1. 商品详情弹窗宽度从1000px增加到1100px，左侧图片区域从340px增加到400px
2. 实现FileReader图片预览功能，支持多图选择和预览
3. 添加产品列表刷新机制，确保用户端显示最新数据
4. 后端更新商品API返回完整数据（包括description字段）
5. 子管理员管理表格ID列显示行号（1,2,3...）而非数据库ID

**修改文件：**
- `frontend/src/styles/index.css` - 弹窗宽度调整、图片预览样式
- `frontend/src/pages/AdminProducts.tsx` - 图片预览功能实现
- `frontend/src/pages/AdminSubAdmins.tsx` - ID显示改为行号
- `frontend/src/App.tsx` - 产品列表刷新机制
- `backend/app/routers/admin_products.py` - 更新商品API返回完整数据

### 十期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 弹窗深度修复 | 使用内联样式确保1200px宽度 | 已通过 |
| 图片显示修复 | 静态文件代理配置，支持真实图片显示 | 已通过 |
| 子管理员删除修复 | 删除后可重新创建同名用户 | 已通过 |
| 全面测试 | 执行核心功能测试用例 | 已通过 |

**优化内容：**
1. 使用内联样式修复弹窗宽度，确保1200px不被CSS覆盖
2. 添加Vite静态文件代理配置，支持`/static`路径代理
3. 更新ImageCarousel和ProductCard组件支持真实图片URL
4. 修改子管理员删除逻辑为硬删除，释放用户名

**修改文件：**
- `frontend/src/components/ProductDetailModal.tsx` - 内联样式修复弹窗宽度
- `frontend/src/components/ImageCarousel.tsx` - 支持真实图片URL
- `frontend/src/components/ProductCard.tsx` - 支持真实图片URL
- `frontend/vite.config.ts` - 添加静态文件代理
- `backend/app/routers/admin.py` - 子管理员硬删除逻辑

**测试结果：**
- 用户认证模块：3/3 通过
- 商品搜索模块：3/3 通过
- 购物车模块：2/2 通过
- 管理后台模块：4/4 通过
- 静态文件服务：2/2 通过

---

### 十一期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 子管理员删除修复 | 删除后用户名可重新使用，硬删除+验证 | 已完成 |
| 订单结算系统 | 从购物车创建订单，填写收货地址和手机号 | 已完成 |
| 订单支付功能 | 模拟支付流程，更新订单状态 | 已完成 |
| 交易额分析界面 | 显示总交易额、订单数、日交易趋势图表 | 已完成 |
| 购物车商品图片 | 购物车侧边栏显示商品真实图片 | 已完成 |

**优化内容：**
1. 后端创建Order和OrderItem数据模型，支持订单系统
2. 后端实现订单API：创建订单、订单列表、支付、取消、统计
3. 前端创建Checkout结算页面，支持填写收货信息
4. 前端创建Orders订单列表页面，支持查看和支付订单
5. 前端创建AdminTransactions交易分析页面，含统计卡片和柱状图
6. 购物车CartDrawer组件支持显示商品真实图片
7. 管理后台侧边栏添加"交易分析"导航链接

**新增文件：**
- `backend/app/models/order.py` - Order和OrderItem数据模型
- `backend/app/routers/order.py` - 订单API路由
- `frontend/src/api/orderApi.ts` - 订单API封装
- `frontend/src/pages/Checkout.tsx` - 结算页面
- `frontend/src/pages/Orders.tsx` - 订单列表页面
- `frontend/src/pages/AdminTransactions.tsx` - 交易分析页面

**修改文件：**
- `backend/app/models/__init__.py` - 导出Order和OrderItem模型
- `backend/app/main.py` - 注册订单路由
- `frontend/src/App.tsx` - 添加结算和订单路由，购物车结算跳转
- `frontend/src/components/CartDrawer.tsx` - 支持显示商品图片
- `frontend/src/components/AdminLayout.tsx` - 添加交易分析导航
- `frontend/src/styles/index.css` - 交易分析页面样式

**API接口：**
- `POST /api/orders/create` - 从购物车创建订单
- `GET /api/orders/list` - 获取用户订单列表
- `POST /api/orders/{id}/pay` - 模拟支付订单
- `POST /api/orders/{id}/cancel` - 取消订单
- `GET /api/orders/stats` - 获取交易统计数据

---

### 十二期优化

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| PostgreSQL 迁移 | 数据库从 SQLite 迁移到 PostgreSQL 15 | 已完成 |
| Elasticsearch 集成 | 搜索从 SQL LIKE 迁移到 Elasticsearch 全文搜索 | 已完成 |
| Docker 环境配置 | 使用 docker-compose 启动 PostgreSQL 和 Elasticsearch | 已完成 |
| 商品 CRUD 同步 | 创建/更新/删除商品时自动同步到 Elasticsearch | 已完成 |
| 种子数据同步 | 种子脚本运行后自动同步所有商品到 Elasticsearch | 已完成 |

**优化内容：**
1. 安装 Docker Desktop 并配置镜像加速
2. 使用 docker-compose 启动 PostgreSQL 15 和 Elasticsearch 8.11.0
3. 将数据库驱动从 aiosqlite 迁移到 asyncpg
4. 将搜索从 SQLAlchemy LIKE 查询迁移到 Elasticsearch 全文搜索
5. 更新配置文件支持 PostgreSQL 和 Elasticsearch 连接
6. 在商品 CRUD 操作中自动同步数据到 Elasticsearch
7. 更新种子脚本以支持 PostgreSQL 和 Elasticsearch 同步

**修改文件：**
- `backend/requirements.txt` - 移除 aiosqlite，添加 asyncpg 和 elasticsearch[async]
- `backend/app/config.py` - 添加 PostgreSQL 和 Elasticsearch 配置
- `backend/.env` - 新建环境变量配置文件
- `backend/app/database.py` - 移除 SQLite 特殊参数
- `backend/app/services/elasticsearch_service.py` - 添加 delete_product 函数
- `backend/app/services/product_service.py` - 集成 Elasticsearch 搜索
- `backend/app/main.py` - 添加 Elasticsearch 初始化和关闭
- `backend/app/routers/admin_products.py` - 商品 CRUD 同步 Elasticsearch
- `backend/app/seed.py` - 添加 Elasticsearch 同步逻辑

**验证结果：**
- PostgreSQL 连接正常，数据完整（52 个商品、6 个用户）
- Elasticsearch 索引正常，搜索功能正常（支持中文搜索）
- 商品 CRUD 操作自动同步到 Elasticsearch
- 前端搜索功能正常工作

---

### 十三期修复

| 功能 | 验收标准 | 状态 |
|------|----------|------|
| 订单创建API修复 | 修复SQLAlchemy查询问题，添加错误处理和日志 | 已完成 |
| 订单支付API修复 | 修复 `.unique()` 查询问题 | 已完成 |
| 订单列表API修复 | 修复 SQLAlchemy eager load 问题 | 已完成 |
| 交易统计API修复 | 修复查询问题，添加管理员权限检查 | 已完成 |
| 前端Token修复 | 修复 localStorage key 不匹配问题 | 已完成 |
| 结算页面支付弹窗 | 添加支付弹窗组件，支持立即支付和稍后支付 | 已完成 |
| 交易分析错误处理 | 添加加载状态和错误提示 | 已完成 |

**问题根因分析：**

1. **订单创建/支付/列表失败**：Order 模型使用 `lazy="joined"` 加载 OrderItem 关系，SQLAlchemy 要求在查询结果上调用 `.unique()` 方法
2. **交易统计失败**：同样的 SQLAlchemy `.unique()` 问题
3. **前端API调用失败**：`orderApi.ts` 使用 `localStorage.getItem('token')` 但登录系统存储的是 `localStorage.getItem('auth_token')`

**修改文件：**
- `backend/app/routers/order.py` - 添加 `.unique()` 方法、错误处理、日志记录
- `frontend/src/api/orderApi.ts` - 修复 token localStorage key
- `frontend/src/pages/Checkout.tsx` - 添加支付弹窗组件
- `frontend/src/pages/AdminTransactions.tsx` - 添加错误处理和重试功能

**验证结果：**
- 订单创建API：正常创建订单，返回订单号和金额
- 订单支付API：模拟支付成功，更新订单状态
- 订单列表API：正确返回用户订单列表
- 交易统计API：返回总交易额、订单数和每日统计
- 前端结算页面：订单创建后弹出支付窗口
- 前端交易分析页面：正确显示统计数据

---

## 十、已知限制与后续优化

### 当前限制

1. **支付**：使用模拟支付流程，无实际支付网关集成
2. **搜索**：Elasticsearch 标准分词器对中文支持有限，可考虑安装 IK 分词器插件

### 后续优化建议

1. 接入真实支付系统（支付宝/微信支付）
2. 添加商品排序功能（价格升降序、销量排序）
3. 安装 Elasticsearch IK 分词器以提升中文搜索质量
4. 添加搜索历史与热门搜索
5. 添加个人中心页面（修改个人信息）
6. 添加 E2E 测试
7. 添加商品收藏功能
8. 图片上传添加CDN集成和图片压缩
