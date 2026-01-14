# SmartBooks 2.0 - 最优设计方案

> 参考 Bigcapital、Akaunting、Frappe Books 等成熟开源方案，取各家之长

---

## 1. 竞品分析与借鉴

### 1.1 主流开源方案对比

| 特性 | Bigcapital | Akaunting | Frappe Books |
|------|------------|-----------|--------------|
| **架构** | 单体 | 模块化单体 | 桌面应用 |
| **技术栈** | NestJS + React | Laravel + Vue | Electron + Vue |
| **许可证** | AGPL ❌ | GPL ⚠️ | AGPL ❌ |
| **多租户** | ✅ | ✅ | ❌ |
| **插件系统** | ❌ | ✅ App Store | ❌ |
| **银行同步** | ✅ Plaid | ✅ | ❌ |
| **离线支持** | ❌ | ❌ | ✅ |
| **移动端** | 响应式 | 响应式 | ❌ |
| **中文支持** | 有限 | ✅ 50+语言 | ✅ |

### 1.2 各家优势提取

```
┌─────────────────────────────────────────────────────────────┐
│                    SmartBooks 2.0                           │
├─────────────────────────────────────────────────────────────┤
│  Bigcapital 借鉴：                                          │
│  ✓ 现代化 UI/UX 设计                                        │
│  ✓ 智能报表与数据分析                                        │
│  ✓ 银行交易自动同步                                          │
│  ✓ 多币种与汇率自动转换                                       │
│  ✓ 角色权限协作                                             │
├─────────────────────────────────────────────────────────────┤
│  Akaunting 借鉴：                                           │
│  ✓ 模块化插件架构（核心免费 + 插件收费）                        │
│  ✓ App Store 生态系统                                       │
│  ✓ 50+ 语言国际化                                           │
│  ✓ 丰富的第三方集成                                          │
│  ✓ RESTful API 设计                                        │
├─────────────────────────────────────────────────────────────┤
│  Frappe Books 借鉴：                                        │
│  ✓ 简洁直观的界面                                           │
│  ✓ 离线优先设计                                             │
│  ✓ 本地数据存储选项                                          │
│  ✓ 低学习成本                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 核心设计原则

### 2.1 架构原则

1. **模块化单体（Modular Monolith）**
   - 初期单体部署，降低复杂度
   - 内部模块清晰边界，未来可拆分微服务
   - 借鉴 DDD 领域驱动设计

2. **插件化设计**
   - 核心功能内置（记账、报表、科目）
   - 高级功能以插件形式提供（POS、工资、库存）
   - 支持第三方开发者贡献插件

3. **API First**
   - 所有功能通过 API 暴露
   - 前后端完全分离
   - 支持第三方系统集成

4. **多租户架构**
   - 单实例服务多企业
   - 数据隔离（Schema 级别或行级别）
   - 支持私有化部署

### 2.2 商业原则

1. **MIT 许可证**
   - 核心代码 MIT 开源
   - 允许闭源二次开发销售
   - 插件可选择闭源

2. **Open Core 模式**
   - 核心免费开源
   - 高级功能付费
   - 云服务订阅制

---

## 3. 系统架构

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                           客户端层                                   │
├──────────────┬──────────────┬──────────────┬───────────────────────┤
│   Web App    │  Mobile App  │  Desktop App │   Third-party Apps    │
│   (React)    │(React Native)│  (Electron)  │     (API 集成)        │
└──────────────┴──────────────┴──────────────┴───────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         API Gateway                                  │
│              (认证、限流、日志、路由)                                  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                     核心服务层 (NestJS)                              │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │   Auth      │ │  Tenant     │ │  Settings   │ │  Billing    │   │
│  │   认证授权   │ │  多租户管理  │ │  系统设置   │ │  订阅计费   │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
├─────────────────────────────────────────────────────────────────────┤
│                      核心业务模块                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │  Accounts   │ │  Journals   │ │  Ledgers    │ │  Reports    │   │
│  │  会计科目    │ │  凭证管理   │ │  账簿查询   │ │  财务报表   │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │ Receivables │ │  Payables   │ │  Banking    │ │  Periods    │   │
│  │  应收管理    │ │  应付管理   │ │  银行对账   │ │  期间管理   │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
├─────────────────────────────────────────────────────────────────────┤
│                      插件模块 (可选安装)                              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │  Inventory  │ │  Payroll    │ │    POS      │ │    CRM      │   │
│  │   库存管理   │ │  工资管理   │ │  收银系统   │ │  客户关系   │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │   Assets    │ │  Expenses   │ │    Tax      │ │   OCR       │   │
│  │  固定资产    │ │  费用报销   │ │  税务管理   │ │  发票识别   │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
├─────────────────────────────────────────────────────────────────────┤
│                        插件引擎                                      │
│           (插件注册、生命周期、依赖管理、权限控制)                      │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         数据层                                       │
├──────────────┬──────────────┬──────────────┬───────────────────────┤
│  PostgreSQL  │    Redis     │    MinIO     │   Elasticsearch       │
│   主数据库    │    缓存      │   文件存储    │    搜索引擎           │
└──────────────┴──────────────┴──────────────┴───────────────────────┘
```

### 3.2 模块化设计

```
src/
├── core/                          # 核心模块（必须）
│   ├── auth/                      # 认证授权
│   ├── tenants/                   # 多租户
│   ├── users/                     # 用户管理
│   ├── companies/                 # 企业管理
│   ├── settings/                  # 系统设置
│   └── common/                    # 公共组件
│
├── accounting/                    # 会计核心（必须）
│   ├── accounts/                  # 会计科目
│   ├── journals/                  # 凭证管理
│   ├── ledgers/                   # 账簿查询
│   ├── reports/                   # 财务报表
│   ├── periods/                   # 会计期间
│   └── currencies/                # 币种汇率
│
├── business/                      # 业务模块（必须）
│   ├── receivables/               # 应收管理
│   ├── payables/                  # 应付管理
│   ├── banking/                   # 银行对账
│   ├── customers/                 # 客户档案
│   └── vendors/                   # 供应商档案
│
└── plugins/                       # 插件模块（可选）
    ├── inventory/                 # 库存管理
    ├── payroll/                   # 工资管理
    ├── pos/                       # 收银系统
    ├── fixed-assets/              # 固定资产
    ├── expenses/                  # 费用报销
    ├── tax/                       # 税务管理
    ├── crm/                       # 客户关系
    ├── ocr/                       # 发票识别
    └── bank-sync/                 # 银行同步
```

---

## 4. 技术栈选型

### 4.1 后端技术栈

| 组件 | 选型 | 理由 |
|------|------|------|
| **框架** | NestJS | TypeScript、模块化、企业级、MIT许可 |
| **ORM** | Prisma | 类型安全、迁移工具、MIT许可 |
| **数据库** | PostgreSQL | 成熟稳定、JSON支持、多租户支持 |
| **缓存** | Redis | 高性能、会话管理、任务队列 |
| **队列** | BullMQ | 基于Redis、可靠的任务处理 |
| **搜索** | MeiliSearch | 轻量、MIT许可、中文友好 |
| **存储** | MinIO | S3兼容、自托管、Apache许可 |
| **文档** | Swagger | OpenAPI 3.0 规范 |

### 4.2 前端技术栈

| 组件 | 选型 | 理由 |
|------|------|------|
| **Web框架** | React 18 | 生态丰富、性能优秀 |
| **UI库** | Ant Design 5 | 企业级、中文友好、MIT许可 |
| **状态管理** | Zustand | 轻量、简单、TypeScript友好 |
| **数据请求** | TanStack Query | 缓存、乐观更新、离线支持 |
| **表单** | React Hook Form | 性能好、验证灵活 |
| **图表** | ECharts | 功能强大、中文支持好 |
| **构建** | Vite | 快速、现代 |

### 4.3 移动端技术栈

| 组件 | 选型 | 理由 |
|------|------|------|
| **框架** | React Native | 代码复用、跨平台 |
| **导航** | React Navigation 6 | 成熟稳定 |
| **UI** | React Native Paper | Material Design |
| **存储** | WatermelonDB | 离线优先、高性能 |

### 4.4 桌面端（可选）

| 组件 | 选型 | 理由 |
|------|------|------|
| **框架** | Tauri | 比 Electron 轻量、Rust 安全 |
| **离线DB** | SQLite | 轻量、本地存储 |

---

## 5. 核心功能设计

### 5.1 功能分层

```
┌─────────────────────────────────────────────────────────────────┐
│                     免费核心功能 (MIT)                           │
├─────────────────────────────────────────────────────────────────┤
│  ✅ 复式记账          ✅ 会计科目管理      ✅ 凭证录入审核        │
│  ✅ 三大财务报表      ✅ 科目余额表        ✅ 明细账/总账         │
│  ✅ 客户/供应商档案   ✅ 应收/应付管理     ✅ 会计期间管理        │
│  ✅ 多币种支持        ✅ 用户权限管理      ✅ 数据导入导出        │
│  ✅ API 接口          ✅ 多语言支持        ✅ 基础仪表盘          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     付费插件功能                                 │
├─────────────────────────────────────────────────────────────────┤
│  💰 库存管理          💰 工资管理          💰 固定资产            │
│  💰 POS 收银系统      💰 费用报销审批      💰 税务申报辅助        │
│  💰 银行自动同步      💰 发票 OCR 识别     💰 高级数据分析        │
│  💰 CRM 客户关系      💰 项目成本核算      💰 预算管理            │
│  💰 多公司合并报表    💰 审计追踪          💰 自动化工作流        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     云服务增值                                   │
├─────────────────────────────────────────────────────────────────┤
│  ☁️ 云托管服务        ☁️ 自动备份          ☁️ 7x24 技术支持      │
│  ☁️ SSL 证书          ☁️ CDN 加速          ☁️ 定制开发服务       │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 凭证管理（核心）

```typescript
// 凭证数据模型
interface Voucher {
  id: string;
  tenantId: string;
  companyId: string;
  periodId: string;

  // 凭证信息
  voucherType: 'receipt' | 'payment' | 'transfer' | 'general';
  voucherNumber: string;
  voucherDate: Date;
  attachmentCount: number;

  // 金额
  totalDebit: Decimal;
  totalCredit: Decimal;

  // 状态
  status: 'draft' | 'pending' | 'approved' | 'posted' | 'voided';

  // 分录
  entries: VoucherEntry[];

  // 审计
  createdBy: string;
  approvedBy?: string;
  approvedAt?: Date;

  // 元数据
  tags?: string[];
  notes?: string;
  attachments?: Attachment[];
}

interface VoucherEntry {
  id: string;
  lineNumber: number;
  accountId: string;         // 科目
  description: string;       // 摘要
  debitAmount: Decimal;
  creditAmount: Decimal;

  // 辅助核算
  auxiliaries?: {
    customerId?: string;
    vendorId?: string;
    departmentId?: string;
    projectId?: string;
    employeeId?: string;
  };

  // 外币
  currency?: string;
  exchangeRate?: Decimal;
  originalAmount?: Decimal;
}
```

### 5.3 报表引擎

```typescript
// 报表定义（声明式）
interface ReportDefinition {
  id: string;
  name: string;
  type: 'balance_sheet' | 'income_statement' | 'cash_flow' | 'custom';

  // 行定义
  rows: ReportRow[];

  // 列定义
  columns: ReportColumn[];

  // 过滤条件
  filters: ReportFilter[];
}

interface ReportRow {
  id: string;
  label: string;
  level: number;
  type: 'header' | 'account' | 'formula' | 'total';

  // 取数规则
  source?: {
    type: 'account' | 'formula';
    accounts?: string[];        // 科目代码
    formula?: string;           // 计算公式 e.g. "R001 + R002"
    balance?: 'debit' | 'credit' | 'net';
  };

  children?: ReportRow[];
}

// 示例：资产负债表定义
const balanceSheet: ReportDefinition = {
  id: 'balance_sheet',
  name: '资产负债表',
  type: 'balance_sheet',
  columns: [
    { id: 'item', label: '项目', type: 'label' },
    { id: 'line', label: '行次', type: 'number' },
    { id: 'end_balance', label: '期末余额', type: 'amount' },
    { id: 'begin_balance', label: '年初余额', type: 'amount' },
  ],
  rows: [
    {
      id: 'assets',
      label: '资产',
      level: 0,
      type: 'header',
      children: [
        {
          id: 'current_assets',
          label: '流动资产：',
          level: 1,
          type: 'header',
          children: [
            {
              id: 'cash',
              label: '货币资金',
              level: 2,
              type: 'account',
              source: {
                type: 'account',
                accounts: ['1001', '1002', '1012'],
                balance: 'debit'
              }
            },
            // ...更多项目
          ]
        }
      ]
    }
  ]
};
```

---

## 6. 插件系统设计

### 6.1 插件架构

```typescript
// 插件接口定义
interface Plugin {
  // 元信息
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;

  // 依赖
  dependencies?: {
    core: string;              // 核心版本要求
    plugins?: string[];        // 依赖的其他插件
  };

  // 定价
  pricing?: {
    type: 'free' | 'paid' | 'subscription';
    price?: number;
    currency?: string;
  };

  // 生命周期钩子
  onInstall?: () => Promise<void>;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;
  onUninstall?: () => Promise<void>;

  // 功能注册
  register: (app: Application) => void;
}

// 插件可以注册的扩展点
interface PluginExtensions {
  // 路由
  routes?: Route[];

  // 菜单项
  menuItems?: MenuItem[];

  // 报表
  reports?: ReportDefinition[];

  // 凭证模板
  voucherTemplates?: VoucherTemplate[];

  // 设置页面
  settings?: SettingPage[];

  // Webhooks
  webhooks?: WebhookDefinition[];

  // 定时任务
  scheduledTasks?: ScheduledTask[];

  // 仪表盘组件
  dashboardWidgets?: DashboardWidget[];
}
```

### 6.2 插件示例：库存管理

```typescript
// plugins/inventory/index.ts
import { Plugin } from '@smartbooks/core';

export default class InventoryPlugin implements Plugin {
  id = 'inventory';
  name = '库存管理';
  version = '1.0.0';
  description = '商品库存管理，支持入库、出库、盘点、库存预警';
  author = 'SmartBooks';

  pricing = {
    type: 'paid',
    price: 299,
    currency: 'CNY'
  };

  register(app) {
    // 注册数据模型
    app.registerModels([
      ProductModel,
      WarehouseModel,
      StockMovementModel,
    ]);

    // 注册 API 路由
    app.registerRoutes([
      { path: '/products', controller: ProductController },
      { path: '/warehouses', controller: WarehouseController },
      { path: '/stock-movements', controller: StockMovementController },
    ]);

    // 注册菜单
    app.registerMenuItems([
      {
        id: 'inventory',
        label: '库存管理',
        icon: 'inventory',
        children: [
          { id: 'products', label: '商品列表', path: '/inventory/products' },
          { id: 'warehouses', label: '仓库管理', path: '/inventory/warehouses' },
          { id: 'stock-in', label: '入库单', path: '/inventory/stock-in' },
          { id: 'stock-out', label: '出库单', path: '/inventory/stock-out' },
          { id: 'stocktaking', label: '库存盘点', path: '/inventory/stocktaking' },
        ]
      }
    ]);

    // 注册报表
    app.registerReports([
      InventorySummaryReport,
      StockMovementReport,
      LowStockAlertReport,
    ]);

    // 注册凭证联动（销售自动减库存）
    app.registerHook('voucher.posted', async (voucher) => {
      if (voucher.hasInventoryItems) {
        await this.updateInventory(voucher);
      }
    });

    // 注册仪表盘组件
    app.registerDashboardWidget({
      id: 'inventory-summary',
      title: '库存概览',
      component: InventorySummaryWidget,
    });
  }
}
```

### 6.3 插件市场

```
┌─────────────────────────────────────────────────────────────────┐
│                      插件市场 (App Store)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🏪 官方插件                                                     │
│  ├── 💰 库存管理 ¥299        ├── 💰 工资管理 ¥399               │
│  ├── 💰 固定资产 ¥199        ├── 💰 POS收银 ¥499                │
│  ├── 💰 费用报销 ¥299        ├── 💰 税务助手 ¥399               │
│  ├── 💰 银行同步 ¥199/年     ├── 💰 发票OCR ¥0.1/张             │
│  └── 💰 高级报表 ¥299        └── 💰 数据分析 ¥499               │
│                                                                 │
│  🌐 第三方插件                                                   │
│  ├── 🆓 微信支付对接          ├── 🆓 钉钉集成                    │
│  ├── 💰 电商平台同步 ¥199     ├── 💰 快递查询 ¥99                │
│  └── 🆓 数据备份工具          └── 💰 自定义报表 ¥149             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. 多租户设计

### 7.1 租户隔离策略

```
方案选择：Schema 级别隔离（推荐）

优点：
- 数据完全隔离，安全性高
- 单独备份恢复
- 性能隔离

实现：
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL                                │
├─────────────────────────────────────────────────────────────┤
│  public (系统表)                                             │
│  ├── tenants          租户信息                               │
│  ├── subscriptions    订阅信息                               │
│  ├── plugins          插件信息                               │
│  └── system_settings  系统设置                               │
├─────────────────────────────────────────────────────────────┤
│  tenant_001 (租户A)                                          │
│  ├── companies, users, accounts, vouchers...                │
├─────────────────────────────────────────────────────────────┤
│  tenant_002 (租户B)                                          │
│  ├── companies, users, accounts, vouchers...                │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 租户中间件

```typescript
// 自动切换租户 Schema
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    // 从 JWT 或 Header 获取租户 ID
    const tenantId = req.user?.tenantId || req.headers['x-tenant-id'];

    if (!tenantId) {
      throw new UnauthorizedException('Tenant not found');
    }

    // 设置当前请求的租户上下文
    const tenant = await this.tenantService.findById(tenantId);

    // 切换数据库 Schema
    await this.prisma.$executeRaw`SET search_path TO ${tenant.schema}`;

    // 存储到 AsyncLocalStorage
    this.tenantContext.set(tenant);

    next();
  }
}
```

---

## 8. API 设计

### 8.1 RESTful API 规范

```yaml
# OpenAPI 3.0 规范

# 认证
POST   /api/v1/auth/login
POST   /api/v1/auth/register
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout

# 企业
GET    /api/v1/companies
POST   /api/v1/companies
GET    /api/v1/companies/:id
PUT    /api/v1/companies/:id
DELETE /api/v1/companies/:id

# 会计科目
GET    /api/v1/accounts
POST   /api/v1/accounts
GET    /api/v1/accounts/:id
PUT    /api/v1/accounts/:id
DELETE /api/v1/accounts/:id
POST   /api/v1/accounts/init-standard    # 初始化标准科目

# 凭证
GET    /api/v1/vouchers
POST   /api/v1/vouchers
GET    /api/v1/vouchers/:id
PUT    /api/v1/vouchers/:id
DELETE /api/v1/vouchers/:id
POST   /api/v1/vouchers/:id/approve      # 审核
POST   /api/v1/vouchers/:id/unapprove    # 反审核
POST   /api/v1/vouchers/:id/post         # 过账
POST   /api/v1/vouchers/:id/void         # 作废
POST   /api/v1/vouchers/batch            # 批量操作

# 账簿查询
GET    /api/v1/ledgers/general           # 总账
GET    /api/v1/ledgers/detail            # 明细账
GET    /api/v1/ledgers/balance           # 科目余额表
GET    /api/v1/ledgers/trial-balance     # 试算平衡表

# 财务报表
GET    /api/v1/reports/balance-sheet     # 资产负债表
GET    /api/v1/reports/income-statement  # 利润表
GET    /api/v1/reports/cash-flow         # 现金流量表
POST   /api/v1/reports/custom            # 自定义报表

# 期间管理
GET    /api/v1/periods
POST   /api/v1/periods/:id/close         # 结账
POST   /api/v1/periods/:id/reopen        # 反结账

# 插件
GET    /api/v1/plugins                   # 已安装插件
GET    /api/v1/plugins/marketplace       # 插件市场
POST   /api/v1/plugins/:id/install       # 安装
POST   /api/v1/plugins/:id/uninstall     # 卸载
POST   /api/v1/plugins/:id/enable        # 启用
POST   /api/v1/plugins/:id/disable       # 禁用
```

### 8.2 GraphQL API（可选）

```graphql
type Query {
  # 凭证查询
  vouchers(
    filter: VoucherFilter
    pagination: PaginationInput
    sort: SortInput
  ): VoucherConnection!

  voucher(id: ID!): Voucher

  # 报表查询
  balanceSheet(date: Date!, compareDate: Date): BalanceSheetReport!
  incomeStatement(startDate: Date!, endDate: Date!): IncomeStatementReport!

  # 账簿查询
  accountBalance(
    accountId: ID!
    startDate: Date!
    endDate: Date!
  ): AccountBalanceResult!
}

type Mutation {
  # 凭证操作
  createVoucher(input: CreateVoucherInput!): Voucher!
  updateVoucher(id: ID!, input: UpdateVoucherInput!): Voucher!
  deleteVoucher(id: ID!): Boolean!
  approveVoucher(id: ID!): Voucher!

  # 期间操作
  closePeriod(periodId: ID!): Period!
}

type Subscription {
  # 实时更新
  voucherUpdated(companyId: ID!): Voucher!
  balanceChanged(accountId: ID!): AccountBalance!
}
```

---

## 9. 商业模式

### 9.1 定价策略

```
┌─────────────────────────────────────────────────────────────────┐
│                         定价方案                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🆓 免费版 (Community)                                          │
│  ├── 核心记账功能                                                │
│  ├── 1 个企业账套                                                │
│  ├── 2 个用户                                                   │
│  ├── 基础报表                                                   │
│  ├── 社区支持                                                   │
│  └── MIT 开源                                                   │
│                                                                 │
│  💼 专业版 (Professional) - ¥99/月 或 ¥999/年                   │
│  ├── 所有核心功能                                                │
│  ├── 3 个企业账套                                                │
│  ├── 10 个用户                                                  │
│  ├── 应收应付管理                                                │
│  ├── 高级报表                                                   │
│  ├── 邮件支持                                                   │
│  └── 可购买付费插件                                              │
│                                                                 │
│  🏢 企业版 (Enterprise) - ¥299/月 或 ¥2999/年                   │
│  ├── 所有专业版功能                                              │
│  ├── 无限企业账套                                                │
│  ├── 无限用户                                                   │
│  ├── 所有官方插件免费                                            │
│  ├── API 高级配额                                               │
│  ├── 专属客服                                                   │
│  ├── 私有化部署支持                                              │
│  └── SLA 保障                                                   │
│                                                                 │
│  🔧 私有化部署 - 一次性 ¥9999 起                                 │
│  ├── 企业版所有功能                                              │
│  ├── 源码授权                                                   │
│  ├── 部署支持                                                   │
│  ├── 1 年免费升级                                               │
│  └── 定制开发（按需报价）                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 收入来源

```
┌─────────────────────────────────────────────────────────────────┐
│                        收入来源                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📦 SaaS 订阅收入 (主要)                                         │
│  ├── 月度/年度订阅费                                             │
│  └── 预计占比：50%                                               │
│                                                                 │
│  🔌 插件销售收入                                                 │
│  ├── 官方付费插件                                                │
│  ├── 第三方插件分成（30%）                                        │
│  └── 预计占比：25%                                               │
│                                                                 │
│  🏢 私有化部署                                                   │
│  ├── 授权费用                                                   │
│  ├── 部署实施服务                                                │
│  └── 预计占比：15%                                               │
│                                                                 │
│  🛠️ 增值服务                                                    │
│  ├── 定制开发                                                   │
│  ├── 技术培训                                                   │
│  ├── 数据迁移                                                   │
│  └── 预计占比：10%                                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. 项目结构

### 10.1 Monorepo 结构

```
smartbooks/
├── package.json                    # Workspace 配置
├── pnpm-workspace.yaml
├── turbo.json                      # Turborepo 配置
│
├── apps/                           # 应用
│   ├── web/                        # Web 前端
│   │   ├── src/
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   ├── mobile/                     # 移动端
│   │   ├── src/
│   │   ├── android/
│   │   ├── ios/
│   │   └── package.json
│   │
│   ├── desktop/                    # 桌面端 (Tauri)
│   │   ├── src/
│   │   ├── src-tauri/
│   │   └── package.json
│   │
│   └── api/                        # 后端 API
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── core/              # 核心模块
│       │   ├── accounting/        # 会计模块
│       │   ├── business/          # 业务模块
│       │   └── plugins/           # 插件模块
│       ├── prisma/
│       │   └── schema.prisma
│       ├── package.json
│       └── nest-cli.json
│
├── packages/                       # 共享包
│   ├── ui/                         # UI 组件库
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── sdk/                        # JavaScript SDK
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── types/                      # TypeScript 类型
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── utils/                      # 工具函数
│   │   ├── src/
│   │   └── package.json
│   │
│   └── i18n/                       # 国际化
│       ├── locales/
│       │   ├── zh-CN.json
│       │   ├── en-US.json
│       │   └── ...
│       └── package.json
│
├── plugins/                        # 官方插件
│   ├── inventory/                  # 库存管理
│   ├── payroll/                    # 工资管理
│   ├── pos/                        # POS 收银
│   ├── fixed-assets/               # 固定资产
│   ├── expenses/                   # 费用报销
│   ├── tax/                        # 税务管理
│   ├── bank-sync/                  # 银行同步
│   └── ocr/                        # 发票识别
│
├── docs/                           # 文档
│   ├── guide/                      # 用户指南
│   ├── api/                        # API 文档
│   ├── plugin-dev/                 # 插件开发
│   └── deployment/                 # 部署文档
│
├── docker/                         # Docker 配置
│   ├── Dockerfile.api
│   ├── Dockerfile.web
│   └── docker-compose.yml
│
├── scripts/                        # 脚本
│   ├── init.sh
│   ├── dev.sh
│   └── deploy.sh
│
└── .github/                        # GitHub 配置
    └── workflows/
        ├── ci.yml
        └── release.yml
```

---

## 11. 开发计划

### Phase 1: 核心基础 (MVP)

**目标**: 可用的记账系统

- [ ] 项目脚手架搭建
- [ ] 用户认证系统
- [ ] 多租户基础架构
- [ ] 企业管理
- [ ] 会计科目管理
- [ ] 凭证录入与审核
- [ ] 基础账簿查询
- [ ] 三大财务报表
- [ ] Web 前端基础

### Phase 2: 业务完善

**目标**: 完整的财务管理

- [ ] 应收/应付管理
- [ ] 客户/供应商档案
- [ ] 银行对账
- [ ] 期末结账
- [ ] 数据导入导出
- [ ] 高级报表
- [ ] 移动端 App

### Phase 3: 插件生态

**目标**: 可扩展的平台

- [ ] 插件引擎开发
- [ ] 插件市场
- [ ] 官方插件开发
  - [ ] 库存管理
  - [ ] 工资管理
  - [ ] 固定资产
  - [ ] 费用报销
- [ ] 第三方插件规范

### Phase 4: 商业化

**目标**: 可盈利的产品

- [ ] 订阅计费系统
- [ ] 支付集成
- [ ] 用户增长功能
- [ ] 性能优化
- [ ] 安全加固
- [ ] 私有化部署方案

---

## 12. 总结

### 12.1 与原方案对比

| 维度 | 原方案 | 新方案 (V2) |
|------|--------|-------------|
| **架构** | 单体 | 模块化单体 + 插件 |
| **许可证** | 未定 | MIT (商业友好) |
| **商业模式** | SaaS | Open Core + 插件市场 |
| **扩展性** | 一般 | 插件化，高扩展 |
| **技术栈** | NestJS | Monorepo + NestJS |
| **多端** | Web + Mobile | Web + Mobile + Desktop |
| **参考** | 自主设计 | 借鉴成熟方案 |

### 12.2 核心优势

1. **MIT 许可证** - 可闭源商业销售
2. **插件化架构** - 核心免费，插件收费
3. **模块化设计** - 易于维护和扩展
4. **多端支持** - Web / Mobile / Desktop
5. **参考成熟方案** - 降低设计风险
6. **开源社区** - 吸引开发者贡献

### 12.3 下一步

1. 确认技术方案
2. 初始化项目结构
3. 开始 Phase 1 开发

---

**文档版本**: v2.0
**创建日期**: 2026-01-13
**参考项目**: Bigcapital, Akaunting, Frappe Books
