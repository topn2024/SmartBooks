# 数据备份与导出功能设计

> 保障数据安全，支持多种格式导出，满足财务合规要求

---

## 1. 功能概览

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        数据备份与导出系统                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  💾 数据备份                                                             │
│  ├── 自动备份：每日/每周/每月定时备份                                     │
│  ├── 手动备份：用户随时触发备份                                          │
│  ├── 增量备份：只备份变化的数据                                          │
│  ├── 云端备份：备份到阿里云OSS/腾讯云COS                                  │
│  └── 本地备份：导出备份文件到本地                                         │
│                                                                         │
│  📤 数据导出                                                             │
│  ├── 凭证导出：Excel/PDF/XML                                            │
│  ├── 报表导出：Excel/PDF/Word                                           │
│  ├── 账簿导出：Excel/PDF                                                │
│  ├── 档案导出：客户/供应商/科目                                          │
│  ├── 全量导出：整个账套数据                                              │
│  └── 审计包导出：符合审计要求的数据包                                     │
│                                                                         │
│  📥 数据导入                                                             │
│  ├── 备份恢复：从备份文件恢复                                            │
│  ├── 数据迁移：从其他软件导入                                            │
│  └── 初始化导入：期初数据/科目/档案                                       │
│                                                                         │
│  🔒 安全保障                                                             │
│  ├── 备份加密：AES-256加密                                              │
│  ├── 访问控制：权限验证                                                  │
│  ├── 操作日志：完整审计追踪                                              │
│  └── 完整性校验：MD5/SHA256校验                                         │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 数据备份

### 2.1 备份策略

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          备份策略                                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  📅 定时备份策略                                                         │
│  ├── 每日备份：每天凌晨2:00自动执行                                       │
│  ├── 每周备份：每周日凌晨3:00全量备份                                     │
│  ├── 每月备份：每月1日凌晨4:00归档备份                                    │
│  └── 结账备份：每次期间结账后自动备份                                     │
│                                                                         │
│  🔄 备份类型                                                             │
│  ├── 全量备份：完整数据库快照                                            │
│  ├── 增量备份：仅备份自上次备份后的变化                                   │
│  └── 差异备份：备份自上次全量备份后的所有变化                              │
│                                                                         │
│  📍 备份存储位置                                                         │
│  ├── 本地存储：服务器本地磁盘                                            │
│  ├── 云端存储：阿里云OSS/腾讯云COS/AWS S3                                │
│  └── 异地存储：跨地域冗余备份                                            │
│                                                                         │
│  ⏰ 备份保留策略                                                         │
│  ├── 日备份：保留最近 7 天                                               │
│  ├── 周备份：保留最近 4 周                                               │
│  ├── 月备份：保留最近 12 个月                                            │
│  └── 年备份：永久保留（财务数据需保留15年）                               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 备份数据结构

```typescript
// 备份元数据
interface BackupMetadata {
  id: string;
  tenantId: string;
  companyId: string;

  // 备份信息
  backupType: 'full' | 'incremental' | 'differential';
  backupTime: Date;
  backupSize: number;
  compressedSize: number;

  // 数据范围
  dataRange: {
    startDate?: Date;
    endDate?: Date;
    tables: string[];
    recordCount: Record<string, number>;
  };

  // 版本信息
  appVersion: string;
  dbVersion: string;
  schemaVersion: string;

  // 安全信息
  encrypted: boolean;
  encryptionMethod?: 'AES-256-GCM';
  checksum: string;
  checksumAlgorithm: 'SHA-256';

  // 存储位置
  storageType: 'local' | 'oss' | 'cos' | 's3';
  storagePath: string;
  storageRegion?: string;

  // 状态
  status: 'pending' | 'running' | 'completed' | 'failed';
  errorMessage?: string;

  // 创建信息
  createdBy: string;
  createdAt: Date;
}

// 备份内容
interface BackupContent {
  metadata: BackupMetadata;

  // 核心数据
  data: {
    // 基础档案
    companies: Company[];
    users: User[];
    accounts: Account[];
    customers: Customer[];
    vendors: Vendor[];

    // 业务数据
    vouchers: Voucher[];
    voucherEntries: VoucherEntry[];
    periods: Period[];

    // 往来数据
    receivables: Receivable[];
    payables: Payable[];

    // 资产数据
    fixedAssets: FixedAsset[];

    // 系统数据
    settings: Setting[];
    auditLogs: AuditLog[];
  };

  // 附件（可选）
  attachments?: {
    invoices: Attachment[];
    contracts: Attachment[];
    receipts: Attachment[];
  };
}
```

### 2.3 备份服务实现

```typescript
// 备份服务
class BackupService {
  private storageProviders: Map<string, StorageProvider>;
  private encryptionService: EncryptionService;
  private compressionService: CompressionService;

  constructor() {
    this.storageProviders = new Map([
      ['local', new LocalStorageProvider()],
      ['oss', new AliyunOSSProvider()],
      ['cos', new TencentCOSProvider()],
      ['s3', new AWSS3Provider()],
    ]);
  }

  // 创建备份
  async createBackup(options: BackupOptions): Promise<BackupResult> {
    const { tenantId, companyId, type, includeAttachments } = options;

    // 1. 创建备份任务
    const backup = await this.createBackupRecord({
      tenantId,
      companyId,
      backupType: type,
      status: 'running',
    });

    try {
      // 2. 导出数据
      const data = await this.exportData(tenantId, companyId, {
        type,
        lastBackupTime: await this.getLastBackupTime(tenantId, companyId, type),
        includeAttachments,
      });

      // 3. 压缩数据
      const compressed = await this.compressionService.compress(data, {
        algorithm: 'gzip',
        level: 9,
      });

      // 4. 加密数据（如果启用）
      let finalData = compressed;
      if (options.encrypt) {
        finalData = await this.encryptionService.encrypt(compressed, {
          algorithm: 'AES-256-GCM',
          key: await this.getEncryptionKey(tenantId),
        });
      }

      // 5. 计算校验和
      const checksum = await this.calculateChecksum(finalData);

      // 6. 上传到存储
      const storagePath = await this.uploadToStorage(
        finalData,
        options.storageType,
        this.generateBackupPath(backup)
      );

      // 7. 更新备份记录
      await this.updateBackupRecord(backup.id, {
        status: 'completed',
        backupSize: data.length,
        compressedSize: finalData.length,
        checksum,
        storagePath,
      });

      return {
        success: true,
        backupId: backup.id,
        size: finalData.length,
        path: storagePath,
      };
    } catch (error) {
      await this.updateBackupRecord(backup.id, {
        status: 'failed',
        errorMessage: error.message,
      });
      throw error;
    }
  }

  // 恢复备份
  async restoreBackup(backupId: string, options: RestoreOptions): Promise<RestoreResult> {
    const backup = await this.getBackupRecord(backupId);

    // 1. 验证权限
    await this.verifyRestorePermission(backup, options.userId);

    // 2. 下载备份文件
    const encryptedData = await this.downloadFromStorage(
      backup.storageType,
      backup.storagePath
    );

    // 3. 验证校验和
    const checksum = await this.calculateChecksum(encryptedData);
    if (checksum !== backup.checksum) {
      throw new Error('备份文件校验失败，文件可能已损坏');
    }

    // 4. 解密（如果加密）
    let compressedData = encryptedData;
    if (backup.encrypted) {
      compressedData = await this.encryptionService.decrypt(encryptedData, {
        algorithm: backup.encryptionMethod,
        key: await this.getEncryptionKey(backup.tenantId),
      });
    }

    // 5. 解压
    const data = await this.compressionService.decompress(compressedData);

    // 6. 验证数据版本兼容性
    await this.validateDataVersion(data.metadata);

    // 7. 恢复数据
    if (options.mode === 'replace') {
      // 完全替换现有数据
      await this.replaceAllData(backup.tenantId, backup.companyId, data);
    } else if (options.mode === 'merge') {
      // 合并数据（保留现有，补充缺失）
      await this.mergeData(backup.tenantId, backup.companyId, data);
    }

    // 8. 记录恢复日志
    await this.logRestoreAction(backup, options);

    return {
      success: true,
      restoredRecords: this.countRecords(data),
    };
  }

  // 定时备份任务
  @Cron('0 2 * * *') // 每天凌晨2点
  async scheduledDailyBackup() {
    const tenants = await this.getActiveTenantsForBackup();

    for (const tenant of tenants) {
      try {
        await this.createBackup({
          tenantId: tenant.id,
          companyId: tenant.defaultCompanyId,
          type: 'incremental',
          storageType: tenant.backupStorageType || 'oss',
          encrypt: true,
        });
      } catch (error) {
        await this.notifyBackupFailure(tenant, error);
      }
    }
  }

  @Cron('0 3 * * 0') // 每周日凌晨3点
  async scheduledWeeklyBackup() {
    // 全量备份
    const tenants = await this.getActiveTenantsForBackup();

    for (const tenant of tenants) {
      await this.createBackup({
        tenantId: tenant.id,
        companyId: tenant.defaultCompanyId,
        type: 'full',
        storageType: tenant.backupStorageType || 'oss',
        encrypt: true,
        includeAttachments: true,
      });
    }
  }

  // 清理过期备份
  @Cron('0 5 * * *') // 每天凌晨5点
  async cleanupExpiredBackups() {
    const retentionPolicy = {
      daily: 7,      // 日备份保留7天
      weekly: 28,    // 周备份保留4周
      monthly: 365,  // 月备份保留1年
    };

    for (const [type, days] of Object.entries(retentionPolicy)) {
      const expiredBackups = await this.getExpiredBackups(type, days);

      for (const backup of expiredBackups) {
        await this.deleteBackup(backup.id);
      }
    }
  }
}
```

---

## 3. 数据导出

### 3.1 支持的导出格式

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        导出格式支持                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  📊 Excel (.xlsx)                                                       │
│  ├── 凭证明细表                                                          │
│  ├── 科目余额表                                                          │
│  ├── 明细账/总账                                                         │
│  ├── 资产负债表/利润表                                                    │
│  ├── 客户/供应商对账单                                                    │
│  └── 自定义报表                                                          │
│                                                                         │
│  📄 PDF                                                                  │
│  ├── 财务报表（带签章）                                                   │
│  ├── 凭证打印                                                            │
│  ├── 账簿打印                                                            │
│  └── 审计报告                                                            │
│                                                                         │
│  📝 Word (.docx)                                                         │
│  ├── 财务分析报告                                                        │
│  ├── 审计说明                                                            │
│  └── 会计政策说明                                                        │
│                                                                         │
│  📋 CSV                                                                  │
│  ├── 原始数据导出                                                        │
│  ├── 批量数据交换                                                        │
│  └── 第三方系统对接                                                       │
│                                                                         │
│  🔧 XML                                                                  │
│  ├── 标准财务数据交换格式                                                 │
│  ├── 税务申报数据                                                        │
│  └── 银企对接数据                                                        │
│                                                                         │
│  📦 JSON                                                                 │
│  ├── API数据交换                                                         │
│  ├── 前端展示数据                                                        │
│  └── 备份数据格式                                                        │
│                                                                         │
│  🗄️ 数据库格式                                                           │
│  ├── SQL 导出脚本                                                        │
│  ├── PostgreSQL dump                                                    │
│  └── SQLite 数据库文件                                                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.2 导出服务实现

```typescript
// 导出服务
class ExportService {
  private exporters: Map<string, Exporter>;

  constructor() {
    this.exporters = new Map([
      ['xlsx', new ExcelExporter()],
      ['pdf', new PDFExporter()],
      ['docx', new WordExporter()],
      ['csv', new CSVExporter()],
      ['xml', new XMLExporter()],
      ['json', new JSONExporter()],
    ]);
  }

  // 导出凭证
  async exportVouchers(options: VoucherExportOptions): Promise<ExportResult> {
    const { tenantId, companyId, startDate, endDate, format, filters } = options;

    // 1. 查询凭证数据
    const vouchers = await this.voucherRepository.find({
      where: {
        tenantId,
        companyId,
        voucherDate: Between(startDate, endDate),
        ...filters,
      },
      relations: ['entries', 'entries.account', 'createdByUser', 'approvedByUser'],
      order: { voucherDate: 'ASC', voucherNumber: 'ASC' },
    });

    // 2. 转换数据格式
    const exportData = this.transformVoucherData(vouchers);

    // 3. 生成导出文件
    const exporter = this.exporters.get(format);
    const fileBuffer = await exporter.export(exportData, {
      template: 'voucher_list',
      title: `凭证明细表 ${startDate} - ${endDate}`,
      company: await this.getCompanyInfo(companyId),
    });

    // 4. 保存并返回下载链接
    const filePath = await this.saveExportFile(fileBuffer, {
      tenantId,
      type: 'voucher',
      format,
    });

    // 5. 记录导出日志
    await this.logExportAction({
      tenantId,
      companyId,
      exportType: 'vouchers',
      recordCount: vouchers.length,
      format,
      filePath,
    });

    return {
      success: true,
      downloadUrl: this.generateDownloadUrl(filePath),
      fileName: `凭证明细表_${startDate}_${endDate}.${format}`,
      recordCount: vouchers.length,
      fileSize: fileBuffer.length,
    };
  }

  // 导出财务报表
  async exportFinancialReport(options: ReportExportOptions): Promise<ExportResult> {
    const { reportType, periodId, format, includeNotes } = options;

    // 1. 生成报表数据
    const reportData = await this.reportService.generateReport(reportType, periodId);

    // 2. 获取公司信息
    const company = await this.getCompanyInfo(options.companyId);

    // 3. 根据格式导出
    const exporter = this.exporters.get(format);

    let fileBuffer: Buffer;
    if (format === 'pdf') {
      // PDF 带签章
      fileBuffer = await exporter.export(reportData, {
        template: `report_${reportType}`,
        company,
        period: await this.getPeriodInfo(periodId),
        includeNotes,
        watermark: company.name,
        signature: options.includeSignature,
      });
    } else {
      fileBuffer = await exporter.export(reportData, {
        template: `report_${reportType}`,
        company,
      });
    }

    const filePath = await this.saveExportFile(fileBuffer, {
      tenantId: options.tenantId,
      type: 'report',
      format,
    });

    return {
      success: true,
      downloadUrl: this.generateDownloadUrl(filePath),
      fileName: `${this.getReportName(reportType)}_${periodId}.${format}`,
    };
  }

  // 导出账簿
  async exportLedger(options: LedgerExportOptions): Promise<ExportResult> {
    const { ledgerType, accountId, startDate, endDate, format } = options;

    let data: any;
    switch (ledgerType) {
      case 'general':
        data = await this.ledgerService.getGeneralLedger(options);
        break;
      case 'detail':
        data = await this.ledgerService.getDetailLedger(options);
        break;
      case 'balance':
        data = await this.ledgerService.getBalanceSheet(options);
        break;
      case 'subsidiary':
        data = await this.ledgerService.getSubsidiaryLedger(options);
        break;
    }

    const exporter = this.exporters.get(format);
    const fileBuffer = await exporter.export(data, {
      template: `ledger_${ledgerType}`,
      company: await this.getCompanyInfo(options.companyId),
    });

    return this.saveAndReturnResult(fileBuffer, options);
  }

  // 导出审计包
  async exportAuditPackage(options: AuditExportOptions): Promise<ExportResult> {
    const { tenantId, companyId, fiscalYear, auditorInfo } = options;

    // 审计包包含的内容
    const auditPackage = {
      // 1. 公司基本信息
      companyInfo: await this.getCompanyInfo(companyId),

      // 2. 会计政策说明
      accountingPolicies: await this.getAccountingPolicies(companyId),

      // 3. 科目余额表（年初、各月、年末）
      balanceSheets: await this.getYearlyBalances(companyId, fiscalYear),

      // 4. 全部凭证
      vouchers: await this.getYearlyVouchers(companyId, fiscalYear),

      // 5. 三大报表
      financialStatements: {
        balanceSheet: await this.reportService.generateReport('balance_sheet', fiscalYear),
        incomeStatement: await this.reportService.generateReport('income_statement', fiscalYear),
        cashFlowStatement: await this.reportService.generateReport('cash_flow', fiscalYear),
      },

      // 6. 明细账
      detailLedgers: await this.getAllDetailLedgers(companyId, fiscalYear),

      // 7. 往来明细
      receivablesDetail: await this.getReceivablesDetail(companyId, fiscalYear),
      payablesDetail: await this.getPayablesDetail(companyId, fiscalYear),

      // 8. 固定资产清单
      fixedAssetsList: await this.getFixedAssetsList(companyId),

      // 9. 银行对账单
      bankStatements: await this.getBankStatements(companyId, fiscalYear),

      // 10. 审计调整分录（如有）
      auditAdjustments: await this.getAuditAdjustments(companyId, fiscalYear),
    };

    // 生成压缩包
    const zipBuffer = await this.createAuditZipPackage(auditPackage, {
      auditorInfo,
      exportDate: new Date(),
    });

    const filePath = await this.saveExportFile(zipBuffer, {
      tenantId,
      type: 'audit_package',
      format: 'zip',
    });

    return {
      success: true,
      downloadUrl: this.generateDownloadUrl(filePath),
      fileName: `审计资料包_${companyId}_${fiscalYear}.zip`,
      fileSize: zipBuffer.length,
    };
  }

  // 全量数据导出（数据迁移用）
  async exportFullData(options: FullExportOptions): Promise<ExportResult> {
    const { tenantId, companyId, format, includeHistory } = options;

    // 导出所有数据
    const fullData = {
      // 元数据
      exportInfo: {
        exportTime: new Date(),
        appVersion: process.env.APP_VERSION,
        exportedBy: options.userId,
      },

      // 基础数据
      company: await this.companyRepository.findOne({ where: { id: companyId } }),
      accounts: await this.accountRepository.find({ where: { companyId } }),
      customers: await this.customerRepository.find({ where: { companyId } }),
      vendors: await this.vendorRepository.find({ where: { companyId } }),
      departments: await this.departmentRepository.find({ where: { companyId } }),
      projects: await this.projectRepository.find({ where: { companyId } }),

      // 业务数据
      periods: await this.periodRepository.find({ where: { companyId } }),
      vouchers: await this.voucherRepository.find({
        where: { companyId },
        relations: ['entries'],
      }),

      // 往来数据
      receivables: await this.receivableRepository.find({ where: { companyId } }),
      payables: await this.payableRepository.find({ where: { companyId } }),

      // 资产数据
      fixedAssets: await this.fixedAssetRepository.find({ where: { companyId } }),

      // 系统设置
      settings: await this.settingRepository.find({ where: { companyId } }),
    };

    // 根据格式导出
    let fileBuffer: Buffer;
    if (format === 'sql') {
      fileBuffer = await this.generateSQLDump(fullData);
    } else if (format === 'sqlite') {
      fileBuffer = await this.generateSQLiteDB(fullData);
    } else {
      const exporter = this.exporters.get(format);
      fileBuffer = await exporter.export(fullData);
    }

    return this.saveAndReturnResult(fileBuffer, {
      ...options,
      type: 'full_export',
    });
  }
}
```

### 3.3 Excel 导出器

```typescript
// Excel 导出器
class ExcelExporter implements Exporter {
  async export(data: any, options: ExportOptions): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();

    // 设置工作簿属性
    workbook.creator = 'SmartBooks';
    workbook.created = new Date();
    workbook.company = options.company?.name;

    // 根据模板生成
    switch (options.template) {
      case 'voucher_list':
        await this.createVoucherSheet(workbook, data, options);
        break;
      case 'report_balance_sheet':
        await this.createBalanceSheetSheet(workbook, data, options);
        break;
      case 'report_income_statement':
        await this.createIncomeStatementSheet(workbook, data, options);
        break;
      case 'ledger_detail':
        await this.createDetailLedgerSheet(workbook, data, options);
        break;
      case 'ledger_balance':
        await this.createBalanceTableSheet(workbook, data, options);
        break;
    }

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
  }

  // 凭证明细表
  private async createVoucherSheet(
    workbook: ExcelJS.Workbook,
    vouchers: Voucher[],
    options: ExportOptions
  ) {
    const sheet = workbook.addWorksheet('凭证明细表');

    // 标题行
    sheet.mergeCells('A1:H1');
    const titleCell = sheet.getCell('A1');
    titleCell.value = `${options.company?.name} 凭证明细表`;
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { horizontal: 'center' };

    // 期间行
    sheet.mergeCells('A2:H2');
    const periodCell = sheet.getCell('A2');
    periodCell.value = `期间：${options.startDate} 至 ${options.endDate}`;
    periodCell.alignment = { horizontal: 'center' };

    // 表头
    const headers = ['日期', '凭证号', '摘要', '科目', '借方金额', '贷方金额', '制单人', '审核人'];
    const headerRow = sheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });

    // 数据行
    for (const voucher of vouchers) {
      for (const entry of voucher.entries) {
        sheet.addRow([
          voucher.voucherDate,
          `${voucher.voucherType}-${voucher.voucherNumber}`,
          entry.description,
          `${entry.account.code} ${entry.account.name}`,
          entry.debitAmount || '',
          entry.creditAmount || '',
          voucher.createdByUser?.name,
          voucher.approvedByUser?.name || '',
        ]);
      }
    }

    // 合计行
    const totalDebit = vouchers.reduce((sum, v) =>
      sum + v.entries.reduce((s, e) => s + (e.debitAmount || 0), 0), 0
    );
    const totalCredit = vouchers.reduce((sum, v) =>
      sum + v.entries.reduce((s, e) => s + (e.creditAmount || 0), 0), 0
    );

    const totalRow = sheet.addRow(['', '', '', '合计', totalDebit, totalCredit, '', '']);
    totalRow.font = { bold: true };

    // 设置列宽
    sheet.columns = [
      { width: 12 },  // 日期
      { width: 15 },  // 凭证号
      { width: 30 },  // 摘要
      { width: 25 },  // 科目
      { width: 15 },  // 借方
      { width: 15 },  // 贷方
      { width: 10 },  // 制单人
      { width: 10 },  // 审核人
    ];

    // 设置数字格式
    sheet.getColumn(5).numFmt = '#,##0.00';
    sheet.getColumn(6).numFmt = '#,##0.00';
  }

  // 科目余额表
  private async createBalanceTableSheet(
    workbook: ExcelJS.Workbook,
    data: BalanceData[],
    options: ExportOptions
  ) {
    const sheet = workbook.addWorksheet('科目余额表');

    // 标题
    sheet.mergeCells('A1:G1');
    sheet.getCell('A1').value = `${options.company?.name} 科目余额表`;
    sheet.getCell('A1').font = { size: 16, bold: true };
    sheet.getCell('A1').alignment = { horizontal: 'center' };

    // 表头
    const headers = ['科目代码', '科目名称', '期初借方', '期初贷方', '本期借方', '本期贷方', '期末借方', '期末贷方'];
    sheet.addRow([]);
    const headerRow = sheet.addRow(headers);
    headerRow.font = { bold: true };

    // 数据
    for (const item of data) {
      sheet.addRow([
        item.accountCode,
        item.accountName,
        item.openingDebit || '',
        item.openingCredit || '',
        item.periodDebit || '',
        item.periodCredit || '',
        item.closingDebit || '',
        item.closingCredit || '',
      ]);
    }

    // 设置数字格式
    for (let i = 3; i <= 8; i++) {
      sheet.getColumn(i).numFmt = '#,##0.00';
    }
  }
}
```

### 3.4 PDF 导出器

```typescript
// PDF 导出器
class PDFExporter implements Exporter {
  private pdfService: PDFService;

  async export(data: any, options: ExportOptions): Promise<Buffer> {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
      info: {
        Title: options.title,
        Author: 'SmartBooks',
        Creator: 'SmartBooks',
      },
    });

    // 添加公司Logo和名称
    await this.addHeader(doc, options.company);

    // 根据模板生成内容
    switch (options.template) {
      case 'voucher_print':
        await this.createVoucherPrint(doc, data, options);
        break;
      case 'report_balance_sheet':
        await this.createBalanceSheetPDF(doc, data, options);
        break;
      case 'report_income_statement':
        await this.createIncomeStatementPDF(doc, data, options);
        break;
    }

    // 添加页脚
    await this.addFooter(doc, options);

    // 添加水印（如果需要）
    if (options.watermark) {
      await this.addWatermark(doc, options.watermark);
    }

    // 添加签章（如果需要）
    if (options.signature) {
      await this.addSignature(doc, options.signature);
    }

    return this.finalize(doc);
  }

  // 凭证打印
  private async createVoucherPrint(
    doc: PDFKit.PDFDocument,
    voucher: Voucher,
    options: ExportOptions
  ) {
    // 凭证头
    doc.fontSize(18).text('记 账 凭 证', { align: 'center' });
    doc.moveDown();

    // 凭证信息
    doc.fontSize(10);
    doc.text(`日期：${voucher.voucherDate}`, 50, doc.y);
    doc.text(`凭证号：${voucher.voucherType}-${voucher.voucherNumber}`, 300, doc.y - 12);
    doc.text(`附件：${voucher.attachmentCount} 张`, 450, doc.y - 12);
    doc.moveDown();

    // 分录表格
    const tableTop = doc.y;
    const columns = [
      { header: '摘要', width: 150 },
      { header: '科目', width: 150 },
      { header: '借方金额', width: 100 },
      { header: '贷方金额', width: 100 },
    ];

    // 绘制表头
    let x = 50;
    for (const col of columns) {
      doc.rect(x, tableTop, col.width, 25).stroke();
      doc.text(col.header, x + 5, tableTop + 8, { width: col.width - 10 });
      x += col.width;
    }

    // 绘制数据行
    let y = tableTop + 25;
    for (const entry of voucher.entries) {
      x = 50;
      const rowData = [
        entry.description,
        `${entry.account.code} ${entry.account.name}`,
        entry.debitAmount?.toFixed(2) || '',
        entry.creditAmount?.toFixed(2) || '',
      ];

      for (let i = 0; i < columns.length; i++) {
        doc.rect(x, y, columns[i].width, 25).stroke();
        doc.text(rowData[i], x + 5, y + 8, { width: columns[i].width - 10 });
        x += columns[i].width;
      }
      y += 25;
    }

    // 合计行
    x = 50;
    doc.rect(x, y, 300, 25).stroke();
    doc.text('合    计', x + 5, y + 8, { width: 290 });
    x += 300;
    doc.rect(x, y, 100, 25).stroke();
    doc.text(voucher.totalDebit.toFixed(2), x + 5, y + 8, { width: 90 });
    x += 100;
    doc.rect(x, y, 100, 25).stroke();
    doc.text(voucher.totalCredit.toFixed(2), x + 5, y + 8, { width: 90 });

    // 签名区
    doc.moveDown(3);
    doc.text(`制单人：${voucher.createdByUser?.name || ''}`, 50);
    doc.text(`审核人：${voucher.approvedByUser?.name || ''}`, 200, doc.y - 12);
    doc.text(`记账人：`, 350, doc.y - 12);
    doc.text(`财务主管：`, 450, doc.y - 12);
  }
}
```

---

## 4. 数据导入与迁移

### 4.1 支持导入的格式

```typescript
// 数据导入服务
class ImportService {
  // 支持的导入格式
  private importers: Map<string, DataImporter> = new Map([
    ['smartbooks', new SmartBooksImporter()],     // 本系统备份
    ['kingdee', new KingdeeImporter()],           // 金蝶
    ['yonyou', new YonyouImporter()],             // 用友
    ['excel', new ExcelImporter()],               // Excel通用
    ['csv', new CSVImporter()],                   // CSV通用
  ]);

  // 导入数据
  async importData(options: ImportOptions): Promise<ImportResult> {
    const { file, sourceSystem, importType, mappingConfig } = options;

    // 1. 解析文件
    const importer = this.importers.get(sourceSystem);
    const rawData = await importer.parse(file);

    // 2. 数据映射
    const mappedData = await this.mapData(rawData, mappingConfig);

    // 3. 数据验证
    const validationResult = await this.validateData(mappedData, importType);
    if (!validationResult.valid) {
      return {
        success: false,
        errors: validationResult.errors,
      };
    }

    // 4. 导入数据
    const importResult = await this.insertData(mappedData, options);

    // 5. 记录导入日志
    await this.logImportAction(options, importResult);

    return importResult;
  }

  // Excel 科目导入模板
  async getAccountImportTemplate(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('科目导入模板');

    // 表头
    sheet.addRow(['科目代码*', '科目名称*', '上级科目代码', '科目类别*', '余额方向*', '是否辅助核算', '备注']);

    // 示例数据
    sheet.addRow(['1001', '库存现金', '', '资产', '借', '否', '']);
    sheet.addRow(['100101', '人民币现金', '1001', '资产', '借', '否', '']);
    sheet.addRow(['1002', '银行存款', '', '资产', '借', '是', '']);

    // 数据验证
    sheet.getColumn(4).eachCell((cell, row) => {
      if (row > 1) {
        cell.dataValidation = {
          type: 'list',
          formulae: ['"资产,负债,权益,收入,费用"'],
        };
      }
    });

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
  }

  // Excel 期初余额导入模板
  async getOpeningBalanceTemplate(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('期初余额导入');

    sheet.addRow(['科目代码*', '科目名称', '借方余额', '贷方余额', '辅助核算-客户', '辅助核算-供应商']);
    sheet.addRow(['1001', '库存现金', '50000', '', '', '']);
    sheet.addRow(['1002', '银行存款', '1000000', '', '', '']);
    sheet.addRow(['1122', '应收账款', '200000', '', '客户A', '']);

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
  }

  // Excel 凭证导入模板
  async getVoucherImportTemplate(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('凭证导入模板');

    sheet.addRow([
      '凭证日期*', '凭证类型', '凭证号', '摘要*', '科目代码*',
      '借方金额', '贷方金额', '客户', '供应商', '部门', '项目'
    ]);

    // 示例
    sheet.addRow(['2026-01-15', '记', '0001', '销售商品', '1002', '11300', '', '', '', '', '']);
    sheet.addRow(['2026-01-15', '记', '0001', '销售商品', '6001', '', '10000', '', '', '', '']);
    sheet.addRow(['2026-01-15', '记', '0001', '销售商品', '222101', '', '1300', '', '', '', '']);

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
  }
}
```

### 4.2 从其他软件迁移

```typescript
// 金蝶数据导入器
class KingdeeImporter implements DataImporter {
  async parse(file: Buffer): Promise<ParsedData> {
    // 解析金蝶导出文件（通常是 .bak 或 .ais）
    // 或解析金蝶导出的 Excel

    return {
      accounts: await this.parseAccounts(file),
      vouchers: await this.parseVouchers(file),
      customers: await this.parseCustomers(file),
      vendors: await this.parseVendors(file),
    };
  }

  // 科目映射（金蝶 -> SmartBooks）
  private accountMapping = {
    // 金蝶科目代码 -> SmartBooks科目代码
    '1001': '1001',  // 库存现金
    '1002': '1002',  // 银行存款
    '1131': '1122',  // 应收账款（金蝶用1131）
    // ... 更多映射
  };
}

// 用友数据导入器
class YonyouImporter implements DataImporter {
  async parse(file: Buffer): Promise<ParsedData> {
    // 解析用友导出文件
    // ...
  }
}
```

---

## 5. API 接口

### 5.1 备份相关 API

```yaml
# 备份管理
POST   /api/v1/backups                    # 创建备份
GET    /api/v1/backups                    # 获取备份列表
GET    /api/v1/backups/:id                # 获取备份详情
DELETE /api/v1/backups/:id                # 删除备份
POST   /api/v1/backups/:id/restore        # 恢复备份
GET    /api/v1/backups/:id/download       # 下载备份文件

# 备份设置
GET    /api/v1/backup-settings            # 获取备份设置
PUT    /api/v1/backup-settings            # 更新备份设置
```

### 5.2 导出相关 API

```yaml
# 通用导出
POST   /api/v1/exports                    # 创建导出任务
GET    /api/v1/exports                    # 获取导出任务列表
GET    /api/v1/exports/:id                # 获取导出任务状态
GET    /api/v1/exports/:id/download       # 下载导出文件

# 快捷导出
GET    /api/v1/vouchers/export            # 导出凭证
GET    /api/v1/reports/:type/export       # 导出报表
GET    /api/v1/ledgers/:type/export       # 导出账簿
GET    /api/v1/audit-package/export       # 导出审计包

# 导出模板
GET    /api/v1/export-templates           # 获取导出模板列表
GET    /api/v1/export-templates/:id       # 获取导出模板详情
```

### 5.3 导入相关 API

```yaml
# 数据导入
POST   /api/v1/imports                    # 创建导入任务
GET    /api/v1/imports                    # 获取导入任务列表
GET    /api/v1/imports/:id                # 获取导入任务状态
POST   /api/v1/imports/:id/confirm        # 确认导入
POST   /api/v1/imports/:id/rollback       # 回滚导入

# 导入模板
GET    /api/v1/import-templates           # 获取导入模板列表
GET    /api/v1/import-templates/:type/download  # 下载导入模板
```

---

## 6. 功能配置

### 6.1 备份设置

```typescript
interface BackupSettings {
  // 自动备份
  autoBackup: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;  // HH:mm
    dayOfWeek?: number;  // 0-6, 周日-周六
    dayOfMonth?: number; // 1-31
  };

  // 存储设置
  storage: {
    type: 'local' | 'oss' | 'cos' | 's3';
    config: {
      // OSS
      accessKeyId?: string;
      accessKeySecret?: string;
      bucket?: string;
      region?: string;
      // 或其他云存储配置
    };
  };

  // 保留策略
  retention: {
    dailyBackups: number;   // 保留天数
    weeklyBackups: number;  // 保留周数
    monthlyBackups: number; // 保留月数
  };

  // 加密设置
  encryption: {
    enabled: boolean;
    method: 'AES-256-GCM';
  };

  // 通知设置
  notification: {
    onSuccess: boolean;
    onFailure: boolean;
    recipients: string[];  // 邮箱列表
  };
}
```

### 6.2 导出设置

```typescript
interface ExportSettings {
  // 默认格式
  defaultFormat: {
    vouchers: 'xlsx' | 'pdf' | 'csv';
    reports: 'xlsx' | 'pdf';
    ledgers: 'xlsx' | 'pdf';
  };

  // PDF 设置
  pdf: {
    paperSize: 'A4' | 'Letter';
    orientation: 'portrait' | 'landscape';
    includeWatermark: boolean;
    watermarkText?: string;
    includeCompanyLogo: boolean;
  };

  // Excel 设置
  excel: {
    includeFormulas: boolean;
    protectSheet: boolean;
    password?: string;
  };

  // 文件存储
  storage: {
    type: 'local' | 'oss';
    retentionDays: number;  // 导出文件保留天数
  };
}
```

---

## 7. 安全与审计

### 7.1 安全措施

```typescript
// 安全检查
class BackupSecurityService {
  // 备份前检查
  async preBackupCheck(options: BackupOptions): Promise<SecurityCheckResult> {
    const checks = [
      this.checkUserPermission(options.userId, 'backup:create'),
      this.checkStorageAccess(options.storageType),
      this.checkDiskSpace(options.estimatedSize),
    ];

    const results = await Promise.all(checks);
    return {
      passed: results.every(r => r.passed),
      checks: results,
    };
  }

  // 恢复前检查
  async preRestoreCheck(backupId: string, userId: string): Promise<SecurityCheckResult> {
    const backup = await this.backupRepository.findOne({ where: { id: backupId } });

    const checks = [
      this.checkUserPermission(userId, 'backup:restore'),
      this.verifyBackupIntegrity(backup),
      this.checkVersionCompatibility(backup),
      this.checkDataConflicts(backup),
    ];

    const results = await Promise.all(checks);
    return {
      passed: results.every(r => r.passed),
      checks: results,
      warnings: results.filter(r => r.warning).map(r => r.warning),
    };
  }

  // 验证备份完整性
  async verifyBackupIntegrity(backup: Backup): Promise<CheckResult> {
    const fileData = await this.downloadBackup(backup);
    const actualChecksum = await this.calculateChecksum(fileData);

    return {
      name: '完整性校验',
      passed: actualChecksum === backup.checksum,
      message: actualChecksum === backup.checksum
        ? '备份文件完整'
        : '备份文件校验失败，可能已损坏',
    };
  }
}
```

### 7.2 审计日志

```typescript
// 审计日志
interface BackupAuditLog {
  id: string;
  tenantId: string;
  action: 'create' | 'restore' | 'delete' | 'download' | 'export' | 'import';
  targetType: 'backup' | 'export' | 'import';
  targetId: string;
  userId: string;
  userName: string;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  details: {
    backupType?: string;
    fileSize?: number;
    recordCount?: number;
    duration?: number;
    success: boolean;
    errorMessage?: string;
  };
}
```

---

## 8. 定价

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      备份与导出功能定价                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🆓 免费版                                                               │
│  ├── 手动备份（每月 2 次）                                               │
│  ├── 本地备份下载                                                        │
│  ├── 基础导出（Excel/CSV）                                               │
│  └── 保留最近 3 个备份                                                   │
│                                                                         │
│  💼 专业版                                                               │
│  ├── 每日自动备份                                                        │
│  ├── 云端备份存储（5GB）                                                 │
│  ├── 全格式导出（Excel/PDF/Word）                                        │
│  ├── 报表导出带签章                                                      │
│  ├── 保留 30 天备份                                                      │
│  └── 数据导入功能                                                        │
│                                                                         │
│  🏢 企业版                                                               │
│  ├── 实时增量备份                                                        │
│  ├── 云端备份存储（50GB）                                                │
│  ├── 异地容灾备份                                                        │
│  ├── 审计包导出                                                          │
│  ├── 永久备份存档                                                        │
│  ├── 数据迁移服务                                                        │
│  └── 专属备份恢复支持                                                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

**文档版本**: v1.0
**创建日期**: 2026-01-13
