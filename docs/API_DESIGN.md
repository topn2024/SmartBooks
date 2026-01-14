# SmartBooks API 设计文档

## 1. API 概述

### 1.1 基本信息
- **Base URL**: `https://api.smartbooks.com/v1`
- **协议**: HTTPS
- **认证方式**: JWT Bearer Token
- **数据格式**: JSON
- **字符编码**: UTF-8

### 1.2 通用响应格式

#### 成功响应
```json
{
  "success": true,
  "data": {},
  "message": "操作成功"
}
```

#### 错误响应
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": {}
  }
}
```

#### 分页响应
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### 1.3 HTTP 状态码
- `200` - 成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未授权
- `403` - 禁止访问
- `404` - 资源不存在
- `409` - 资源冲突
- `422` - 验证错误
- `500` - 服务器错误

---

## 2. 认证授权

### 2.1 用户注册
```
POST /auth/register
```

**请求体**:
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "mobile": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string"
    },
    "token": "jwt_token"
  }
}
```

### 2.2 用户登录
```
POST /auth/login
```

**请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "companies": []
    },
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token",
    "expiresIn": 604800
  }
}
```

### 2.3 刷新Token
```
POST /auth/refresh
```

**请求体**:
```json
{
  "refreshToken": "string"
}
```

### 2.4 退出登录
```
POST /auth/logout
```

---

## 3. 企业管理

### 3.1 创建企业
```
POST /companies
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "string",
  "taxNumber": "string",
  "companyType": "small_scale | general_taxpayer",
  "industry": "string",
  "address": "string",
  "contactPhone": "string",
  "legalPerson": "string",
  "establishedDate": "2024-01-01"
}
```

### 3.2 获取企业列表
```
GET /companies
Authorization: Bearer {token}
```

**查询参数**:
- `page`: 页码（默认1）
- `pageSize`: 每页数量（默认20）
- `search`: 搜索关键词

### 3.3 获取企业详情
```
GET /companies/{companyId}
Authorization: Bearer {token}
```

### 3.4 更新企业信息
```
PUT /companies/{companyId}
Authorization: Bearer {token}
```

### 3.5 切换当前企业
```
POST /companies/{companyId}/switch
Authorization: Bearer {token}
```

---

## 4. 会计科目

### 4.1 获取科目列表
```
GET /companies/{companyId}/subjects
Authorization: Bearer {token}
```

**查询参数**:
- `category`: 科目类别（asset/liability/equity/revenue/expense）
- `level`: 科目级别
- `isActive`: 是否启用
- `search`: 搜索关键词

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "code": "1001",
      "name": "库存现金",
      "category": "asset",
      "direction": "debit",
      "level": 1,
      "isActive": true,
      "children": []
    }
  ]
}
```

### 4.2 创建科目
```
POST /companies/{companyId}/subjects
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "code": "string",
  "name": "string",
  "parentId": "uuid",
  "category": "asset | liability | equity | revenue | expense",
  "direction": "debit | credit",
  "hasAuxiliary": false,
  "auxiliaryTypes": []
}
```

### 4.3 更新科目
```
PUT /companies/{companyId}/subjects/{subjectId}
```

### 4.4 删除科目
```
DELETE /companies/{companyId}/subjects/{subjectId}
```

### 4.5 初始化标准科目
```
POST /companies/{companyId}/subjects/init-standard
Authorization: Bearer {token}
```

---

## 5. 凭证管理

### 5.1 创建凭证
```
POST /companies/{companyId}/vouchers
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "voucherType": "receipt | payment | transfer | general",
  "voucherDate": "2024-01-15",
  "attachmentCount": 2,
  "entries": [
    {
      "lineNumber": 1,
      "subjectId": "uuid",
      "summary": "销售商品",
      "debitAmount": 11300,
      "creditAmount": 0,
      "auxiliaryItems": []
    },
    {
      "lineNumber": 2,
      "subjectId": "uuid",
      "summary": "销售商品",
      "debitAmount": 0,
      "creditAmount": 10000
    },
    {
      "lineNumber": 3,
      "subjectId": "uuid",
      "summary": "销售商品",
      "debitAmount": 0,
      "creditAmount": 1300
    }
  ]
}
```

### 5.2 获取凭证列表
```
GET /companies/{companyId}/vouchers
Authorization: Bearer {token}
```

**查询参数**:
- `periodId`: 会计期间ID
- `startDate`: 开始日期
- `endDate`: 结束日期
- `voucherType`: 凭证类型
- `status`: 凭证状态
- `createdBy`: 制单人
- `search`: 搜索关键词（凭证号、摘要）
- `page`: 页码
- `pageSize`: 每页数量

### 5.3 获取凭证详情
```
GET /companies/{companyId}/vouchers/{voucherId}
Authorization: Bearer {token}
```

### 5.4 更新凭证
```
PUT /companies/{companyId}/vouchers/{voucherId}
Authorization: Bearer {token}
```

### 5.5 删除凭证
```
DELETE /companies/{companyId}/vouchers/{voucherId}
Authorization: Bearer {token}
```

### 5.6 审核凭证
```
POST /companies/{companyId}/vouchers/{voucherId}/approve
Authorization: Bearer {token}
```

### 5.7 反审核凭证
```
POST /companies/{companyId}/vouchers/{voucherId}/unapprove
Authorization: Bearer {token}
```

### 5.8 批量审核
```
POST /companies/{companyId}/vouchers/batch-approve
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "voucherIds": ["uuid1", "uuid2"]
}
```

### 5.9 红字冲销
```
POST /companies/{companyId}/vouchers/{voucherId}/reverse
Authorization: Bearer {token}
```

---

## 6. 账簿查询

### 6.1 总账
```
GET /companies/{companyId}/ledgers/general
Authorization: Bearer {token}
```

**查询参数**:
- `periodId`: 会计期间
- `subjectId`: 科目ID
- `startDate`: 开始日期
- `endDate`: 结束日期

### 6.2 明细账
```
GET /companies/{companyId}/ledgers/detail
Authorization: Bearer {token}
```

**查询参数**:
- `subjectId`: 科目ID（必填）
- `startDate`: 开始日期
- `endDate`: 结束日期
- `auxiliaryItemId`: 辅助核算项

### 6.3 科目余额表
```
GET /companies/{companyId}/ledgers/balance
Authorization: Bearer {token}
```

**查询参数**:
- `periodId`: 会计期间
- `level`: 科目级别
- `category`: 科目类别

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "subjectCode": "1001",
      "subjectName": "库存现金",
      "openingBalance": 10000,
      "debitAmount": 50000,
      "creditAmount": 45000,
      "closingBalance": 15000
    }
  ]
}
```

### 6.4 多栏账
```
GET /companies/{companyId}/ledgers/multi-column
Authorization: Bearer {token}
```

### 6.5 日记账
```
GET /companies/{companyId}/ledgers/journal
Authorization: Bearer {token}
```

**查询参数**:
- `type`: 现金 | 银行
- `accountId`: 账户ID
- `startDate`: 开始日期
- `endDate`: 结束日期

---

## 7. 财务报表

### 7.1 资产负债表
```
GET /companies/{companyId}/reports/balance-sheet
Authorization: Bearer {token}
```

**查询参数**:
- `periodId`: 会计期间
- `date`: 报表日期

**响应**:
```json
{
  "success": true,
  "data": {
    "reportDate": "2024-12-31",
    "assets": [
      {
        "item": "流动资产",
        "lineNumber": 1,
        "endBalance": 1000000,
        "beginBalance": 800000,
        "children": [
          {
            "item": "库存现金",
            "lineNumber": 2,
            "endBalance": 15000,
            "beginBalance": 10000
          }
        ]
      }
    ],
    "liabilities": [],
    "equity": []
  }
}
```

### 7.2 利润表
```
GET /companies/{companyId}/reports/income-statement
Authorization: Bearer {token}
```

**查询参数**:
- `periodId`: 会计期间
- `startDate`: 开始日期
- `endDate`: 结束日期

### 7.3 现金流量表
```
GET /companies/{companyId}/reports/cash-flow
Authorization: Bearer {token}
```

### 7.4 试算平衡表
```
GET /companies/{companyId}/reports/trial-balance
Authorization: Bearer {token}
```

---

## 8. 往来管理

### 8.1 应收账款

#### 创建应收单
```
POST /companies/{companyId}/receivables
Authorization: Bearer {token}
```

#### 收款核销
```
POST /companies/{companyId}/receivables/{receivableId}/write-off
Authorization: Bearer {token}
```

#### 账龄分析
```
GET /companies/{companyId}/receivables/aging-analysis
Authorization: Bearer {token}
```

### 8.2 应付账款

#### 创建应付单
```
POST /companies/{companyId}/payables
```

#### 付款核销
```
POST /companies/{companyId}/payables/{payableId}/write-off
```

---

## 9. 固定资产

### 9.1 资产列表
```
GET /companies/{companyId}/fixed-assets
Authorization: Bearer {token}
```

### 9.2 新增资产
```
POST /companies/{companyId}/fixed-assets
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "string",
  "assetCode": "string",
  "category": "string",
  "originalValue": 100000,
  "depreciationMethod": "straight_line",
  "depreciationYears": 5,
  "residualRate": 5,
  "startDate": "2024-01-01"
}
```

### 9.3 计提折旧
```
POST /companies/{companyId}/fixed-assets/depreciate
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "periodId": "uuid",
  "assetIds": []
}
```

---

## 10. 期末处理

### 10.1 结账
```
POST /companies/{companyId}/periods/{periodId}/close
Authorization: Bearer {token}
```

### 10.2 反结账
```
POST /companies/{companyId}/periods/{periodId}/unclose
Authorization: Bearer {token}
```

### 10.3 结转损益
```
POST /companies/{companyId}/periods/{periodId}/close-profit
Authorization: Bearer {token}
```

---

## 11. 系统管理

### 11.1 数据导出
```
GET /companies/{companyId}/export/vouchers
Authorization: Bearer {token}
```

**查询参数**:
- `format`: excel | pdf | json
- `startDate`: 开始日期
- `endDate`: 结束日期

### 11.2 数据备份
```
POST /companies/{companyId}/backup
Authorization: Bearer {token}
```

### 11.3 操作日志
```
GET /companies/{companyId}/logs
Authorization: Bearer {token}
```

---

## 12. 错误码

| 错误码 | 说明 |
|--------|------|
| `AUTH_001` | 用户名或密码错误 |
| `AUTH_002` | Token已过期 |
| `AUTH_003` | Token无效 |
| `AUTH_004` | 权限不足 |
| `COMPANY_001` | 企业不存在 |
| `COMPANY_002` | 税号已存在 |
| `VOUCHER_001` | 凭证不平衡 |
| `VOUCHER_002` | 凭证已审核 |
| `VOUCHER_003` | 期间已结账 |
| `SUBJECT_001` | 科目代码重复 |
| `SUBJECT_002` | 科目已使用 |
| `PERIOD_001` | 期间未开启 |
| `PERIOD_002` | 期间已结账 |
| `VALIDATION_001` | 参数验证失败 |

---

## 附录

### A. 认证流程
1. 用户登录获取 accessToken 和 refreshToken
2. 请求时在 Header 中携带: `Authorization: Bearer {accessToken}`
3. accessToken 过期时使用 refreshToken 刷新
4. refreshToken 过期需重新登录

### B. 限流策略
- 普通接口: 100次/分钟
- 登录接口: 10次/分钟
- 导出接口: 5次/分钟

### C. Webhook 事件
支持的 Webhook 事件:
- `voucher.created` - 凭证创建
- `voucher.approved` - 凭证审核
- `period.closed` - 期间结账
- `report.generated` - 报表生成
