# 项目结构说明

## 目录结构

```
accounting-system/
├── README.md                           # 项目说明文档
├── .gitignore                          # Git忽略文件
├── .env.example                        # 环境变量模板
├── docker-compose.yml                  # Docker编排配置
│
├── docs/                               # 文档目录
│   ├── DESIGN_PROPOSAL.md             # 设计提案
│   ├── API_DESIGN.md                  # API设计文档
│   ├── DATABASE.md                    # 数据库设计文档
│   ├── PROJECT_STRUCTURE.md           # 项目结构说明（本文件）
│   ├── DEPLOYMENT.md                  # 部署指南
│   ├── DEVELOPMENT.md                 # 开发指南
│   └── CHANGELOG.md                   # 更新日志
│
├── scripts/                            # 脚本目录
│   ├── init.sh                        # 项目初始化脚本
│   ├── dev.sh                         # 开发环境启动脚本
│   ├── build.sh                       # 构建脚本
│   └── deploy.sh                      # 部署脚本
│
├── database/                           # 数据库相关
│   ├── init/                          # 数据库初始化脚本
│   │   ├── 01-init.sql               # 建表脚本
│   │   └── 02-seed-subjects.sql      # 标准科目数据
│   ├── migrations/                    # 数据库迁移
│   └── seeds/                         # 种子数据
│
├── backend/                            # 后端服务
│   ├── src/                           # 源代码
│   │   ├── main.ts                   # 入口文件
│   │   ├── app.module.ts             # 根模块
│   │   │
│   │   ├── common/                   # 公共模块
│   │   │   ├── decorators/          # 装饰器
│   │   │   ├── filters/             # 异常过滤器
│   │   │   ├── guards/              # 守卫
│   │   │   ├── interceptors/        # 拦截器
│   │   │   ├── pipes/               # 管道
│   │   │   └── utils/               # 工具函数
│   │   │
│   │   ├── config/                   # 配置
│   │   │   ├── database.config.ts
│   │   │   ├── redis.config.ts
│   │   │   └── app.config.ts
│   │   │
│   │   ├── modules/                  # 业务模块
│   │   │   ├── auth/                # 认证授权
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── dto/
│   │   │   │   └── strategies/
│   │   │   │
│   │   │   ├── users/               # 用户管理
│   │   │   │   ├── users.controller.ts
│   │   │   │   ├── users.service.ts
│   │   │   │   ├── users.module.ts
│   │   │   │   ├── dto/
│   │   │   │   └── entities/
│   │   │   │
│   │   │   ├── companies/           # 企业管理
│   │   │   ├── subjects/            # 会计科目
│   │   │   ├── vouchers/            # 凭证管理
│   │   │   ├── ledgers/             # 账簿查询
│   │   │   ├── reports/             # 财务报表
│   │   │   ├── receivables/         # 应收管理
│   │   │   ├── payables/            # 应付管理
│   │   │   ├── fixed-assets/        # 固定资产
│   │   │   ├── periods/             # 会计期间
│   │   │   ├── salary/              # 工资管理
│   │   │   ├── expenses/            # 费用报销
│   │   │   ├── taxes/               # 税务管理
│   │   │   ├── invoices/            # 发票管理
│   │   │   └── analytics/           # 数据分析
│   │   │
│   │   └── database/                 # 数据库
│   │       ├── entities/            # 实体
│   │       ├── repositories/        # 仓储
│   │       └── migrations/          # 迁移
│   │
│   ├── test/                          # 测试
│   │   ├── unit/                     # 单元测试
│   │   ├── integration/              # 集成测试
│   │   └── e2e/                      # 端到端测试
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   └── Dockerfile
│
├── frontend-web/                       # Web前端
│   ├── public/                        # 静态资源
│   │   ├── index.html
│   │   └── favicon.ico
│   │
│   ├── src/                           # 源代码
│   │   ├── main.tsx                  # 入口文件
│   │   ├── App.tsx                   # 根组件
│   │   │
│   │   ├── assets/                   # 资源文件
│   │   │   ├── images/
│   │   │   └── styles/
│   │   │
│   │   ├── components/               # 公共组件
│   │   │   ├── Layout/
│   │   │   ├── Header/
│   │   │   ├── Sidebar/
│   │   │   ├── Table/
│   │   │   ├── Form/
│   │   │   └── Charts/
│   │   │
│   │   ├── pages/                    # 页面组件
│   │   │   ├── Login/               # 登录
│   │   │   ├── Dashboard/           # 仪表盘
│   │   │   ├── Vouchers/            # 凭证管理
│   │   │   │   ├── VoucherList.tsx
│   │   │   │   ├── VoucherForm.tsx
│   │   │   │   └── VoucherDetail.tsx
│   │   │   ├── Ledgers/             # 账簿查询
│   │   │   ├── Reports/             # 财务报表
│   │   │   ├── Subjects/            # 会计科目
│   │   │   ├── FixedAssets/         # 固定资产
│   │   │   ├── Receivables/         # 应收管理
│   │   │   ├── Payables/            # 应付管理
│   │   │   ├── Salary/              # 工资管理
│   │   │   ├── Expenses/            # 费用报销
│   │   │   ├── Settings/            # 系统设置
│   │   │   └── NotFound/            # 404页面
│   │   │
│   │   ├── hooks/                    # 自定义Hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useCompany.ts
│   │   │   └── useVoucher.ts
│   │   │
│   │   ├── store/                    # 状态管理
│   │   │   ├── index.ts
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── companySlice.ts
│   │   │   │   └── voucherSlice.ts
│   │   │   └── api/
│   │   │       ├── authApi.ts
│   │   │       └── voucherApi.ts
│   │   │
│   │   ├── services/                 # 服务层
│   │   │   ├── api.ts               # API配置
│   │   │   ├── auth.service.ts
│   │   │   ├── voucher.service.ts
│   │   │   └── report.service.ts
│   │   │
│   │   ├── utils/                    # 工具函数
│   │   │   ├── format.ts            # 格式化
│   │   │   ├── validate.ts          # 验证
│   │   │   └── constants.ts         # 常量
│   │   │
│   │   ├── types/                    # 类型定义
│   │   │   ├── user.ts
│   │   │   ├── company.ts
│   │   │   ├── voucher.ts
│   │   │   └── report.ts
│   │   │
│   │   └── router/                   # 路由配置
│   │       └── index.tsx
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── frontend-mobile/                    # 移动端App
│   ├── App.tsx                        # 根组件
│   ├── index.js                       # 入口文件
│   │
│   ├── src/                           # 源代码
│   │   ├── screens/                  # 页面
│   │   │   ├── Login/
│   │   │   ├── Home/
│   │   │   ├── Vouchers/
│   │   │   ├── Expenses/
│   │   │   └── Reports/
│   │   │
│   │   ├── components/               # 组件
│   │   ├── navigation/               # 导航
│   │   ├── services/                 # 服务
│   │   ├── store/                    # 状态管理
│   │   ├── utils/                    # 工具
│   │   └── types/                    # 类型
│   │
│   ├── android/                       # Android配置
│   ├── ios/                           # iOS配置
│   ├── package.json
│   └── tsconfig.json
│
└── deployment/                         # 部署配置
    ├── nginx/                         # Nginx配置
    │   ├── nginx.conf
    │   └── conf.d/
    │       └── default.conf
    │
    ├── ssl/                           # SSL证书
    ├── prometheus/                    # Prometheus配置
    │   └── prometheus.yml
    │
    ├── grafana/                       # Grafana配置
    │   └── dashboards/
    │
    └── kubernetes/                    # K8s配置（可选）
        ├── deployment.yaml
        ├── service.yaml
        └── ingress.yaml
```

## 模块说明

### 后端模块

#### 核心业务模块
- **auth**: 认证授权（登录、注册、JWT）
- **users**: 用户管理
- **companies**: 企业管理
- **subjects**: 会计科目管理
- **vouchers**: 凭证管理（核心）
- **ledgers**: 账簿查询
- **reports**: 财务报表生成

#### 业务辅助模块
- **receivables**: 应收账款管理
- **payables**: 应付账款管理
- **fixed-assets**: 固定资产管理
- **periods**: 会计期间管理
- **salary**: 工资管理
- **expenses**: 费用报销
- **taxes**: 税务管理
- **invoices**: 发票管理
- **analytics**: 数据分析

#### 基础设施模块
- **common**: 公共模块（装饰器、守卫、过滤器等）
- **config**: 配置管理
- **database**: 数据库（实体、迁移）

### 前端模块

#### Web端核心页面
- **Dashboard**: 经营看板
- **Vouchers**: 凭证管理（录入、审核、查询）
- **Ledgers**: 账簿查询（总账、明细账、余额表）
- **Reports**: 财务报表（三大报表）
- **Subjects**: 会计科目设置
- **Settings**: 系统设置

#### 移动端核心功能
- **快速记账**: 简化的凭证录入
- **费用报销**: 拍照上传、OCR识别
- **报表查看**: 移动端优化的报表展示
- **审批**: 凭证审批、报销审批

## 技术说明

### 后端技术栈
- **框架**: NestJS (Node.js框架)
- **ORM**: TypeORM
- **数据库**: PostgreSQL
- **缓存**: Redis
- **验证**: class-validator + class-transformer
- **文档**: Swagger/OpenAPI

### 前端技术栈
- **Web**: React 18 + TypeScript + Vite
- **UI库**: Ant Design
- **状态管理**: Redux Toolkit
- **路由**: React Router
- **请求**: Axios + RTK Query
- **图表**: ECharts

### 移动端技术栈
- **框架**: React Native
- **导航**: React Navigation
- **状态管理**: Redux Toolkit
- **UI组件**: React Native Elements

## 开发规范

### 命名规范
- **文件**: kebab-case (voucher-list.tsx)
- **组件**: PascalCase (VoucherList)
- **函数**: camelCase (getVoucherList)
- **常量**: UPPER_SNAKE_CASE (MAX_VOUCHER_COUNT)
- **接口/类型**: PascalCase (VoucherDto)

### 目录规范
- 每个模块包含: controller, service, module, dto, entities
- 测试文件与源文件同目录: `*.spec.ts`
- 类型定义文件: `*.interface.ts` 或 `*.type.ts`

### Git提交规范
```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型**:
- feat: 新功能
- fix: 修复
- docs: 文档
- style: 格式
- refactor: 重构
- test: 测试
- chore: 构建/工具

## 环境变量

参考 `.env.example` 文件配置环境变量:
- 数据库连接
- Redis连接
- JWT密钥
- 文件存储
- 第三方服务

## 下一步

1. 初始化后端项目: `cd backend && npm init`
2. 初始化前端项目: `cd frontend-web && npm create vite@latest`
3. 配置数据库连接
4. 运行迁移脚本
5. 开始开发
