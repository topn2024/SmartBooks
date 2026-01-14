# SmartBooks

小微企业智能记账系统 - 基于 MIT 许可证的开源财务软件

## 特性

- 🏢 **多租户架构** - 支持多企业、多用户协作
- 📊 **专业记账** - 复式记账、标准科目、凭证管理
- 📈 **财务报表** - 资产负债表、利润表、科目余额表
- 🤖 **AI 智能** - 自然语言记账、智能分类（规划中）
- 📱 **多端支持** - Web、Mobile、Desktop
- 🔌 **插件系统** - 可扩展的插件架构（规划中）

## 技术栈

### 后端
- **框架**: NestJS 10
- **ORM**: Prisma 5
- **数据库**: PostgreSQL
- **缓存**: Redis
- **认证**: JWT + Passport

### 前端
- **框架**: React 18
- **UI**: Ant Design 5
- **状态管理**: Zustand
- **数据请求**: TanStack Query
- **构建**: Vite

## 项目结构

```
smartbooks/
├── apps/
│   ├── api/              # 后端 API (NestJS)
│   ├── web/              # Web 前端 (React)
│   └── mobile/           # 移动端 (React Native) - 规划中
├── packages/
│   ├── types/            # TypeScript 类型
│   ├── utils/            # 工具函数
│   └── ui/               # 共享 UI 组件
├── plugins/              # 插件目录
├── docs/                 # 文档
└── docker/               # Docker 配置
```

## 快速开始

### 环境要求

- Node.js >= 20
- pnpm >= 9
- PostgreSQL >= 14
- Redis >= 6

### 安装

```bash
# 克隆项目
git clone https://github.com/your-org/smartbooks.git
cd smartbooks

# 安装依赖
pnpm install

# 配置环境变量
cp apps/api/.env.example apps/api/.env

# 初始化数据库
pnpm db:generate
pnpm db:migrate

# 启动开发服务器
pnpm dev
```

### Docker 部署

```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d
```

## API 文档

启动后端后访问: http://localhost:3000/api/docs

## 核心功能

### 会计科目
- 标准科目初始化（小企业会计准则）
- 自定义科目
- 辅助核算（客户/供应商/部门/项目）

### 记账凭证
- 收款/付款/转账/通用凭证
- 借贷平衡校验
- 凭证审核流程
- 附件管理

### 财务报表
- 资产负债表
- 利润表
- 科目余额表
- 明细账/总账

### 期间管理
- 会计期间管理
- 期末结账
- 反结账

## 开发计划

### Phase 1: 核心功能 ✅
- [x] 用户认证
- [x] 多租户架构
- [x] 会计科目
- [x] 凭证管理
- [x] 财务报表
- [x] Web 前端

### Phase 2: 业务完善
- [ ] 应收应付管理
- [ ] 银行对账
- [ ] 数据导入导出
- [ ] Mobile App

### Phase 3: 插件生态
- [ ] 插件引擎
- [ ] 库存管理插件
- [ ] 工资管理插件
- [ ] 发票识别插件

### Phase 4: 商业化
- [ ] 订阅计费
- [ ] 私有化部署
- [ ] SaaS 云服务

## 许可证

MIT License - 可自由商用

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

- 邮箱: support@smartbooks.io
- 文档: https://docs.smartbooks.io
