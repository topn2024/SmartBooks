# SmartBooks AI 智能化模块设计

> 大模型集成、自学习、联邦学习、智能识别、语音录入

---

## 1. AI 能力全景

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SmartBooks AI 智能中枢                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🧠 大模型层 (LLM Layer)                                                 │
│  ├── 多模型支持：GPT-4 / Claude / 通义千问 / 文心一言 (线上API)          │
│  ├── 智能对话：自然语言记账、财务问答                                     │
│  ├── 智能分析：异常检测、趋势预测、决策建议                               │
│  └── 智能生成：报表解读、财务摘要、凭证生成                               │
│                                                                         │
│  👁️ 视觉识别层 (Vision Layer)                                           │
│  ├── 票据识别：增值税发票、普通发票、收据、合同                            │
│  ├── 账单解析：银行账单、信用卡账单、支付宝/微信账单                       │
│  ├── 表格提取：Excel、PDF表格智能解析                                    │
│  └── 手写识别：手写单据、签名识别                                        │
│                                                                         │
│  🎤 语音交互层 (Voice Layer)                                             │
│  ├── 语音识别：普通话、方言、专业财务术语                                  │
│  ├── 语义理解：意图识别、实体抽取、上下文理解                              │
│  ├── 语音合成：报表播报、语音提醒                                        │
│  └── 多轮对话：连续语音记账                                              │
│                                                                         │
│  📚 自学习层 (Self-Learning Layer)                                       │
│  ├── 用户行为学习：科目偏好、摘要习惯、审核模式                            │
│  ├── 规则学习：自动分类规则、匹配规则                                     │
│  ├── 反馈优化：用户纠错 → 模型微调                                       │
│  └── 个性化模型：每个企业的专属模型                                       │
│                                                                         │
│  🌐 联邦学习层 (Federated Learning Layer)                                │
│  ├── 隐私保护：数据不出本地，只共享模型参数                                │
│  ├── 协同进化：多企业共同提升模型能力                                     │
│  ├── 行业知识：行业特定的财务规则学习                                     │
│  └── 差分隐私：添加噪声保护敏感信息                                       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 系统架构

### 2.1 AI 服务架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              客户端                                      │
├────────────────┬────────────────┬────────────────┬─────────────────────┤
│   Web App      │   Mobile App   │   Desktop      │   微信小程序         │
│   (拍照/上传)   │ (拍照/语音/AR)  │   (批量导入)   │   (快捷记账)         │
└────────────────┴────────────────┴────────────────┴─────────────────────┘
                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                           AI Gateway                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │  负载均衡   │ │  模型路由   │ │  流量控制   │ │  结果缓存        │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ↓                        ↓                        ↓
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────────────┐
│   LLM 服务       │    │   视觉服务       │    │      语音服务            │
│  ┌───────────┐  │    │  ┌───────────┐  │    │  ┌───────────────────┐  │
│  │ OpenAI    │  │    │  │ 百度OCR   │  │    │  │ 阿里云ASR         │  │
│  │ Claude    │  │    │  │ 腾讯OCR   │  │    │  │ 讯飞ASR           │  │
│  │ 通义千问   │  │    │  │ 阿里云OCR │  │    │  │ 腾讯ASR           │  │
│  │ 文心一言   │  │    │  ├───────────┤  │    │  ├───────────────────┤  │
│  │ 智谱GLM   │  │    │  │ 表格解析  │  │    │  │ NLU (语义理解)    │  │
│  └───────────┘  │    │  │ 云端服务  │  │    │  │ 意图+实体抽取     │  │
│  ┌───────────┐  │    │  ├───────────┤  │    │  ├───────────────────┤  │
│  │ 财务Agent │  │    │  │ 发票验真  │  │    │  │ TTS (语音合成)    │  │
│  │ RAG知识库 │  │    │  │ 税务接口  │  │    │  │ 阿里云/讯飞TTS    │  │
│  └───────────┘  │    │  └───────────┘  │    │  └───────────────────┘  │
└─────────────────┘    └─────────────────┘    └─────────────────────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                          AI 中台服务                                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │  模型管理   │ │  特征工程   │ │  训练引擎   │ │  推理引擎        │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────┘   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │  自学习引擎 │ │ 联邦学习引擎│ │  知识图谱   │ │  规则引擎        │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                            数据层                                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │ 向量数据库  │ │  模型仓库   │ │  训练数据   │ │  用户反馈库      │   │
│  │ (Milvus)   │ │ (MLflow)   │ │  (特征库)   │ │  (标注数据)      │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 技术栈

| 模块 | 技术选型 | 说明 |
|------|----------|------|
| **LLM 接入** | LangChain / LlamaIndex | 多模型统一接入 |
| **LLM 服务** | OpenAI / Claude / 通义千问 / 文心一言 | 线上API调用 |
| **OCR引擎** | 百度OCR / 腾讯OCR / 阿里云OCR | 云端OCR服务 |
| **表格解析** | 百度文档解析 / 腾讯文档识别 | 云端表格提取 |
| **语音识别** | 阿里云ASR / 讯飞 / 腾讯ASR | 云端语音服务 |
| **语音合成** | 阿里云TTS / 讯飞TTS | 云端语音合成 |
| **向量库** | 阿里云向量检索 / Pinecone | 云端向量服务 |
| **联邦学习** | FATE Cloud / 蚂蚁摩斯 | 云端联邦学习 |

---

## 3. 大模型集成

### 3.1 多模型统一接口

```typescript
// AI Provider 抽象层
interface AIProvider {
  // 基础能力
  chat(messages: Message[], options?: ChatOptions): Promise<ChatResponse>;
  complete(prompt: string, options?: CompleteOptions): Promise<string>;

  // 财务专属能力
  parseVoucher(description: string): Promise<VoucherSuggestion>;
  analyzeFinancial(data: FinancialData): Promise<AnalysisReport>;
  answerQuestion(question: string, context: AccountingContext): Promise<Answer>;
}

// 模型配置
interface ModelConfig {
  provider: 'openai' | 'anthropic' | 'qwen' | 'wenxin' | 'zhipu' | 'moonshot';
  model: string;
  apiKey: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
}

// 支持的线上模型
const SUPPORTED_MODELS = {
  openai: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  anthropic: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'],
  qwen: ['qwen-max', 'qwen-plus', 'qwen-turbo'],           // 通义千问
  wenxin: ['ernie-4.0', 'ernie-3.5'],                      // 文心一言
  zhipu: ['glm-4', 'glm-4-flash'],                         // 智谱AI
  moonshot: ['moonshot-v1-8k', 'moonshot-v1-32k'],         // Kimi
};
```

### 3.2 财务 Agent 设计

```typescript
// 财务 AI Agent
class FinanceAgent {
  private llm: AIProvider;
  private tools: Tool[];
  private memory: ConversationMemory;
  private knowledge: KnowledgeBase;

  // 可用工具
  tools = [
    new CreateVoucherTool(),      // 创建凭证
    new QueryBalanceTool(),       // 查询余额
    new GenerateReportTool(),     // 生成报表
    new SearchTransactionTool(),  // 搜索交易
    new AnalyzeTrendTool(),       // 分析趋势
    new CalculateTaxTool(),       // 计算税费
  ];

  // 自然语言记账
  async processNaturalLanguage(input: string): Promise<AgentResponse> {
    // 1. 意图识别
    const intent = await this.classifyIntent(input);

    // 2. 实体抽取
    const entities = await this.extractEntities(input, intent);

    // 3. 执行动作
    switch (intent) {
      case 'create_voucher':
        return this.createVoucherFromNL(input, entities);
      case 'query_balance':
        return this.queryBalance(entities);
      case 'generate_report':
        return this.generateReport(entities);
      case 'financial_qa':
        return this.answerQuestion(input);
      default:
        return this.handleGeneral(input);
    }
  }

  // 智能凭证生成
  async createVoucherFromNL(
    input: string,
    entities: ExtractedEntities
  ): Promise<VoucherSuggestion> {
    const prompt = `
      你是一个专业的会计，请根据以下描述生成会计凭证：

      描述：${input}

      已识别信息：
      - 金额：${entities.amount}
      - 日期：${entities.date}
      - 对方单位：${entities.counterparty}
      - 业务类型：${entities.businessType}

      企业会计科目表：
      ${await this.getAccountList()}

      请生成借贷分录，返回JSON格式：
      {
        "entries": [
          {"account": "科目名称", "direction": "debit/credit", "amount": 金额}
        ],
        "summary": "摘要",
        "confidence": 置信度0-1
      }
    `;

    const result = await this.llm.complete(prompt);
    return JSON.parse(result);
  }
}
```

### 3.3 RAG 知识增强

```typescript
// 财务知识库
class FinanceKnowledgeBase {
  private vectorStore: VectorStore;
  private embeddings: Embeddings;

  // 知识来源
  sources = [
    '企业会计准则',
    '小企业会计准则',
    '税法法规',
    '行业会计制度',
    '企业历史凭证',
    '企业自定义规则',
  ];

  // 构建索引
  async buildIndex() {
    for (const source of this.sources) {
      const documents = await this.loadDocuments(source);
      const chunks = await this.splitDocuments(documents);
      const vectors = await this.embeddings.embed(chunks);
      await this.vectorStore.upsert(vectors);
    }
  }

  // RAG 检索增强
  async retrieve(query: string, k: number = 5): Promise<Document[]> {
    const queryVector = await this.embeddings.embed(query);
    const results = await this.vectorStore.search(queryVector, k);
    return results.map(r => r.document);
  }

  // 带知识增强的问答
  async answerWithRAG(question: string): Promise<Answer> {
    // 检索相关知识
    const relevantDocs = await this.retrieve(question);

    // 构建 Prompt
    const prompt = `
      基于以下财务知识回答问题：

      相关知识：
      ${relevantDocs.map(d => d.content).join('\n\n')}

      问题：${question}

      请给出专业、准确的回答。如果知识库中没有相关信息，请说明。
    `;

    return this.llm.chat([{ role: 'user', content: prompt }]);
  }
}
```

---

## 4. 智能票据识别

### 4.1 支持的票据类型

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        票据识别支持矩阵                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  📄 发票类                                                               │
│  ├── 增值税专用发票（全电/纸质）                                          │
│  ├── 增值税普通发票                                                      │
│  ├── 电子发票（PDF/OFD）                                                 │
│  ├── 机打发票                                                           │
│  ├── 定额发票                                                           │
│  ├── 出租车/火车票/机票                                                  │
│  └── 过路费发票                                                          │
│                                                                         │
│  🧾 收据类                                                               │
│  ├── 收款收据                                                           │
│  ├── 付款凭证                                                           │
│  ├── 银行回单                                                           │
│  └── POS小票                                                            │
│                                                                         │
│  📋 账单类                                                               │
│  ├── 银行对账单（PDF/Excel）                                             │
│  ├── 信用卡账单                                                          │
│  ├── 支付宝账单                                                          │
│  ├── 微信支付账单                                                        │
│  ├── 美团/饿了么账单                                                     │
│  └── 各类SaaS平台账单                                                    │
│                                                                         │
│  📝 合同类                                                               │
│  ├── 采购合同（金额/付款条款提取）                                         │
│  ├── 销售合同                                                           │
│  ├── 租赁合同                                                           │
│  └── 服务合同                                                           │
│                                                                         │
│  📊 报表类                                                               │
│  ├── Excel 财务数据                                                      │
│  ├── PDF 报表                                                           │
│  └── 图片表格                                                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.2 识别引擎设计

```typescript
// 票据识别服务
class DocumentRecognitionService {
  private ocrProviders: OCRProvider[];
  private entityExtractor: EntityExtractor;
  private classifier: DocumentClassifier;
  private llmService: LLMService;

  // 云端OCR服务（按需切换）
  ocrProviders = [
    new BaiduOCRProvider(),     // 百度OCR - 发票专项准确率高
    new TencentOCRProvider(),   // 腾讯OCR - 通用场景
    new AliyunOCRProvider(),    // 阿里云OCR - 成本较低
    new HeheinfoProvider(),     // 合合信息 - 专业票据
  ];

  // 识别流程
  async recognize(file: File): Promise<RecognitionResult> {
    // 1. 文件预处理（压缩、格式转换）
    const image = await this.preprocess(file);

    // 2. 文档类型分类（使用LLM快速分类）
    const docType = await this.classifyDocument(image);

    // 3. 选择最优OCR服务商
    const ocrProvider = this.selectProvider(docType);

    // 4. 调用云端OCR识别
    const ocrResult = await ocrProvider.recognize(image, {
      type: docType,
      enableStructure: true,  // 启用结构化识别
    });

    // 5. LLM 增强实体抽取（处理OCR遗漏或错误）
    const entities = await this.extractEntitiesWithLLM(ocrResult, docType);

    // 6. 生成凭证建议
    const voucherSuggestion = await this.generateVoucherSuggestion(entities, docType);

    return {
      docType,
      rawText: ocrResult.text,
      entities,
      voucherSuggestion,
      confidence: ocrResult.confidence,
      originalImage: image,
      provider: ocrProvider.name,
      cost: ocrResult.cost,  // 记录API调用成本
    };
  }

  // 选择最优OCR服务商
  private selectProvider(docType: DocumentType): OCRProvider {
    // 根据票据类型选择最优服务商
    const providerMap = {
      'vat_invoice': this.ocrProviders.find(p => p.name === 'baidu'),      // 增值税发票用百度
      'bank_statement': this.ocrProviders.find(p => p.name === 'aliyun'), // 银行账单用阿里
      'receipt': this.ocrProviders.find(p => p.name === 'tencent'),       // 收据用腾讯
      'contract': this.ocrProviders.find(p => p.name === 'heheinfo'),     // 合同用合合
    };
    return providerMap[docType] || this.ocrProviders[0];
  }

  // 发票专项识别
  async recognizeInvoice(file: File): Promise<InvoiceData> {
    const result = await this.recognize(file);

    return {
      invoiceCode: result.entities.invoiceCode,
      invoiceNumber: result.entities.invoiceNumber,
      invoiceDate: result.entities.invoiceDate,
      buyerName: result.entities.buyerName,
      buyerTaxNumber: result.entities.buyerTaxNumber,
      sellerName: result.entities.sellerName,
      sellerTaxNumber: result.entities.sellerTaxNumber,
      amount: result.entities.amount,
      taxAmount: result.entities.taxAmount,
      totalAmount: result.entities.totalAmount,
      items: result.entities.items,
      checkCode: result.entities.checkCode,
      // 发票验真
      verificationResult: await this.verifyInvoice(result.entities),
    };
  }
}

// 发票数据结构
interface InvoiceData {
  invoiceCode: string;         // 发票代码
  invoiceNumber: string;       // 发票号码
  invoiceDate: Date;           // 开票日期
  invoiceType: InvoiceType;    // 发票类型
  buyerName: string;           // 购买方名称
  buyerTaxNumber: string;      // 购买方税号
  sellerName: string;          // 销售方名称
  sellerTaxNumber: string;     // 销售方税号
  amount: Decimal;             // 金额
  taxAmount: Decimal;          // 税额
  totalAmount: Decimal;        // 价税合计
  taxRate: number;             // 税率
  items: InvoiceItem[];        // 明细项目
  checkCode?: string;          // 校验码
  machineCode?: string;        // 机器编号
  verificationResult?: VerificationResult;  // 验真结果
}
```

### 4.3 账单导入引擎

```typescript
// 账单解析器接口
interface BillParser {
  name: string;
  supportedFormats: string[];
  parse(file: File): Promise<BillTransaction[]>;
}

// 支持的账单类型
const BILL_PARSERS: BillParser[] = [
  // 银行账单
  new ICBCBillParser(),          // 工商银行
  new CCBBillParser(),           // 建设银行
  new ABCBillParser(),           // 农业银行
  new BOCBillParser(),           // 中国银行
  new CMBBillParser(),           // 招商银行
  new SPDBBillParser(),          // 浦发银行

  // 信用卡账单
  new CreditCardBillParser(),    // 通用信用卡

  // 第三方支付
  new AlipayBillParser(),        // 支付宝
  new WechatPayBillParser(),     // 微信支付

  // 电商平台
  new TaobaoOrderParser(),       // 淘宝订单
  new JDOrderParser(),           // 京东订单
  new PinduoduoOrderParser(),    // 拼多多订单

  // SaaS平台
  new MeituanBillParser(),       // 美团
  new DidiReceiptParser(),       // 滴滴
  new AWSBillParser(),           // AWS账单
  new AliyunBillParser(),        // 阿里云账单

  // 通用解析
  new GenericCSVParser(),        // 通用CSV
  new GenericExcelParser(),      // 通用Excel
  new GenericPDFParser(),        // 通用PDF表格
];

// 账单导入服务
class BillImportService {
  // 自动检测账单类型
  async detectBillType(file: File): Promise<string> {
    const content = await this.readFileContent(file);

    for (const parser of BILL_PARSERS) {
      if (await parser.canParse(content)) {
        return parser.name;
      }
    }

    // 使用 LLM 识别未知格式
    return this.detectWithLLM(content);
  }

  // 导入账单
  async importBill(file: File, options?: ImportOptions): Promise<ImportResult> {
    // 1. 检测账单类型
    const billType = options?.billType || await this.detectBillType(file);

    // 2. 选择解析器
    const parser = this.getParser(billType);

    // 3. 解析账单
    const transactions = await parser.parse(file);

    // 4. 智能分类（使用自学习模型）
    const classifiedTxns = await this.classifyTransactions(transactions);

    // 5. 生成凭证建议
    const vouchers = await this.generateVouchers(classifiedTxns);

    // 6. 去重检测
    const deduplicated = await this.deduplicateWithExisting(vouchers);

    return {
      totalCount: transactions.length,
      importedCount: deduplicated.length,
      duplicateCount: transactions.length - deduplicated.length,
      vouchers: deduplicated,
      needsReview: deduplicated.filter(v => v.confidence < 0.8),
    };
  }

  // 智能交易分类
  async classifyTransactions(
    transactions: BillTransaction[]
  ): Promise<ClassifiedTransaction[]> {
    return Promise.all(
      transactions.map(async (txn) => {
        // 1. 规则匹配
        const ruleMatch = await this.matchRules(txn);
        if (ruleMatch) {
          return { ...txn, ...ruleMatch, source: 'rule' };
        }

        // 2. 历史相似匹配
        const historyMatch = await this.matchHistory(txn);
        if (historyMatch && historyMatch.confidence > 0.9) {
          return { ...txn, ...historyMatch, source: 'history' };
        }

        // 3. ML 模型预测
        const mlPrediction = await this.predictWithML(txn);
        if (mlPrediction.confidence > 0.7) {
          return { ...txn, ...mlPrediction, source: 'ml' };
        }

        // 4. LLM 推理
        const llmResult = await this.classifyWithLLM(txn);
        return { ...txn, ...llmResult, source: 'llm' };
      })
    );
  }
}

// 账单交易结构
interface BillTransaction {
  transactionId: string;
  transactionDate: Date;
  postDate?: Date;
  description: string;
  counterparty?: string;
  amount: Decimal;
  direction: 'income' | 'expense';
  category?: string;
  originalData: Record<string, any>;
}
```

---

## 5. 自学习系统

### 5.1 自学习架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          自学习系统                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  📊 数据收集层                                                           │
│  ├── 用户行为日志（点击、修改、确认、删除）                                │
│  ├── 凭证修正记录（AI建议 vs 用户最终输入）                               │
│  ├── 科目选择历史                                                        │
│  ├── 摘要编写习惯                                                        │
│  └── 审核模式偏好                                                        │
│                                                                         │
│  🔄 特征工程层                                                           │
│  ├── 交易特征：金额、时间、对方、描述                                     │
│  ├── 上下文特征：行业、企业规模、历史模式                                  │
│  ├── 用户特征：角色、操作习惯、偏好                                       │
│  └── 时序特征：周期性、季节性                                             │
│                                                                         │
│  🧠 模型训练层                                                           │
│  ├── 科目分类模型（多标签分类）                                           │
│  ├── 金额预测模型（回归）                                                │
│  ├── 摘要生成模型（Seq2Seq）                                             │
│  ├── 异常检测模型（Autoencoder）                                         │
│  └── 规则发现模型（关联规则挖掘）                                         │
│                                                                         │
│  🎯 推理应用层                                                           │
│  ├── 实时科目推荐                                                        │
│  ├── 智能摘要补全                                                        │
│  ├── 凭证自动生成                                                        │
│  ├── 异常交易预警                                                        │
│  └── 个性化报表                                                          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 自学习模型

```typescript
// 自学习服务
class SelfLearningService {
  private featureStore: FeatureStore;
  private modelRegistry: ModelRegistry;
  private trainingPipeline: TrainingPipeline;

  // 收集用户反馈
  async collectFeedback(feedback: UserFeedback) {
    // 记录 AI 建议 vs 用户最终选择
    await this.featureStore.saveFeedback({
      type: feedback.type,
      aiSuggestion: feedback.aiSuggestion,
      userChoice: feedback.userChoice,
      context: feedback.context,
      timestamp: new Date(),
      tenantId: feedback.tenantId,
    });

    // 触发增量训练（如果累积足够样本）
    await this.checkAndTriggerTraining(feedback.tenantId);
  }

  // 科目分类模型
  async trainAccountClassifier(tenantId: string) {
    // 获取训练数据
    const samples = await this.featureStore.getTrainingSamples(tenantId, {
      type: 'account_classification',
      minConfidence: 0.9,  // 只用高置信度样本
    });

    if (samples.length < 100) {
      return; // 样本不足，跳过训练
    }

    // 特征提取
    const features = samples.map(s => ({
      description: s.description,
      amount: s.amount,
      counterparty: s.counterparty,
      // 文本特征
      descriptionEmbedding: await this.getEmbedding(s.description),
      // 数值特征
      amountBucket: this.bucketize(s.amount),
      dayOfWeek: s.date.getDay(),
      monthOfYear: s.date.getMonth(),
    }));

    const labels = samples.map(s => s.accountCode);

    // 训练模型
    const model = await this.trainingPipeline.train({
      modelType: 'text_classification',
      features,
      labels,
      hyperparams: {
        epochs: 10,
        batchSize: 32,
        learningRate: 0.001,
      },
    });

    // 注册模型
    await this.modelRegistry.register({
      tenantId,
      modelType: 'account_classifier',
      version: Date.now().toString(),
      model,
      metrics: await this.evaluate(model, features, labels),
    });
  }

  // 智能科目推荐
  async recommendAccounts(
    transaction: Transaction,
    tenantId: string
  ): Promise<AccountRecommendation[]> {
    // 1. 获取租户专属模型
    const model = await this.modelRegistry.getLatest(tenantId, 'account_classifier');

    // 2. 特征提取
    const features = await this.extractFeatures(transaction);

    // 3. 模型预测
    const predictions = await model.predict(features);

    // 4. 结合规则引擎
    const ruleBasedSuggestions = await this.ruleEngine.match(transaction);

    // 5. 融合结果
    return this.mergeSuggestions(predictions, ruleBasedSuggestions);
  }

  // 规则自动发现
  async discoverRules(tenantId: string): Promise<DiscoveredRule[]> {
    // 获取历史凭证
    const vouchers = await this.getHistoricalVouchers(tenantId, { limit: 10000 });

    // 关联规则挖掘
    const rules = await this.mineAssociationRules(vouchers, {
      minSupport: 0.05,
      minConfidence: 0.8,
    });

    // 规则验证
    const validatedRules = await this.validateRules(rules, vouchers);

    // 保存规则
    for (const rule of validatedRules) {
      await this.ruleEngine.saveRule(tenantId, rule);
    }

    return validatedRules;
  }
}

// 发现的规则示例
interface DiscoveredRule {
  id: string;
  name: string;
  conditions: {
    field: string;
    operator: 'contains' | 'equals' | 'gt' | 'lt' | 'regex';
    value: any;
  }[];
  actions: {
    setAccount: string;
    setSummary: string;
    setTags: string[];
  };
  support: number;     // 支持度
  confidence: number;  // 置信度
  lift: number;        // 提升度
}
```

---

## 6. 联邦学习系统

### 6.1 联邦学习架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          联邦学习架构                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                     ┌─────────────────────┐                             │
│                     │   联邦服务器         │                             │
│                     │   (参数聚合中心)     │                             │
│                     └─────────────────────┘                             │
│                              │                                          │
│           ┌──────────────────┼──────────────────┐                      │
│           │                  │                  │                      │
│           ↓                  ↓                  ↓                      │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐          │
│  │   企业 A 节点    │ │   企业 B 节点    │ │   企业 C 节点    │          │
│  │  ┌───────────┐  │ │  ┌───────────┐  │ │  ┌───────────┐  │          │
│  │  │ 本地数据   │  │ │  │ 本地数据   │  │ │  │ 本地数据   │  │          │
│  │  │ (不出域)  │  │ │  │ (不出域)  │  │ │  │ (不出域)  │  │          │
│  │  └───────────┘  │ │  └───────────┘  │ │  └───────────┘  │          │
│  │  ┌───────────┐  │ │  ┌───────────┐  │ │  ┌───────────┐  │          │
│  │  │ 本地模型   │  │ │  │ 本地模型   │  │ │  │ 本地模型   │  │          │
│  │  │ 本地训练   │  │ │  │ 本地训练   │  │ │  │ 本地训练   │  │          │
│  │  └───────────┘  │ │  └───────────┘  │ │  └───────────┘  │          │
│  │       │         │ │       │         │ │       │         │          │
│  │       ↓         │ │       ↓         │ │       ↓         │          │
│  │  ┌───────────┐  │ │  ┌───────────┐  │ │  ┌───────────┐  │          │
│  │  │ 梯度/参数  │  │ │  │ 梯度/参数  │  │ │  │ 梯度/参数  │  │          │
│  │  │ (加密上传) │  │ │  │ (加密上传) │  │ │  │ (加密上传) │  │          │
│  │  └───────────┘  │ │  └───────────┘  │ │  └───────────┘  │          │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘          │
│                                                                         │
│  隐私保护措施：                                                          │
│  ├── 差分隐私：添加噪声保护个体数据                                       │
│  ├── 安全聚合：加密梯度，服务器只能看到聚合结果                            │
│  ├── 同态加密：加密状态下计算                                            │
│  └── 本地化：原始数据永不出企业                                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 6.2 联邦学习实现

```typescript
// 联邦学习服务
class FederatedLearningService {
  private coordinator: FederatedCoordinator;
  private localTrainer: LocalTrainer;
  private privacyEngine: PrivacyEngine;

  // 联邦训练配置
  config = {
    minParticipants: 10,           // 最少参与方
    roundsPerEpoch: 5,             // 每轮通信次数
    localEpochs: 3,                // 本地训练轮数
    differentialPrivacy: {
      enabled: true,
      epsilon: 1.0,                // 隐私预算
      delta: 1e-5,
    },
    secureAggregation: true,       // 安全聚合
  };

  // 参与联邦学习（客户端）
  async participateInFederation(tenantId: string) {
    // 1. 获取全局模型
    const globalModel = await this.coordinator.getGlobalModel();

    // 2. 本地训练
    const localData = await this.getLocalTrainingData(tenantId);
    const localModel = await this.localTrainer.train(globalModel, localData, {
      epochs: this.config.localEpochs,
    });

    // 3. 计算模型更新（梯度）
    const modelUpdate = this.computeModelUpdate(globalModel, localModel);

    // 4. 添加差分隐私噪声
    const noisyUpdate = await this.privacyEngine.addNoise(modelUpdate, {
      epsilon: this.config.differentialPrivacy.epsilon,
      delta: this.config.differentialPrivacy.delta,
    });

    // 5. 加密上传
    const encryptedUpdate = await this.privacyEngine.encrypt(noisyUpdate);
    await this.coordinator.submitUpdate(tenantId, encryptedUpdate);

    // 6. 等待聚合完成，获取新全局模型
    const newGlobalModel = await this.coordinator.waitForAggregation();

    // 7. 更新本地模型
    await this.updateLocalModel(tenantId, newGlobalModel);
  }

  // 联邦聚合（服务端）
  async aggregateUpdates() {
    // 1. 收集所有参与方的更新
    const updates = await this.coordinator.collectUpdates();

    if (updates.length < this.config.minParticipants) {
      throw new Error('参与方不足，无法聚合');
    }

    // 2. 安全聚合（只能看到聚合结果，不能看到单个更新）
    const aggregatedUpdate = await this.secureAggregate(updates);

    // 3. 更新全局模型
    const newGlobalModel = this.applyUpdate(
      await this.coordinator.getGlobalModel(),
      aggregatedUpdate
    );

    // 4. 模型验证
    const metrics = await this.validateModel(newGlobalModel);

    // 5. 发布新模型
    await this.coordinator.publishGlobalModel(newGlobalModel, metrics);

    return { model: newGlobalModel, metrics, participants: updates.length };
  }
}

// 联邦学习用例
const FEDERATED_MODELS = [
  {
    name: '行业科目分类器',
    description: '基于全行业数据训练的科目分类模型',
    participants: ['零售业', '制造业', '服务业'],
    privacyLevel: 'high',
  },
  {
    name: '异常交易检测器',
    description: '跨企业学习的异常模式检测',
    participants: ['all'],
    privacyLevel: 'high',
  },
  {
    name: '摘要生成模型',
    description: '学习通用的摘要写作模式',
    participants: ['all'],
    privacyLevel: 'medium',
  },
];
```

---

## 7. 语音交互系统

### 7.1 语音交互架构

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          语音交互系统                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🎤 语音输入                                                             │
│  │                                                                      │
│  ↓                                                                      │
│  ┌─────────────────┐                                                   │
│  │   语音采集      │  实时流式采集                                       │
│  │   VAD 端点检测  │  检测说话起止                                       │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  ┌─────────────────┐                                                   │
│  │   语音识别(ASR) │  Whisper / 阿里云 / 讯飞                            │
│  │   方言支持      │  普通话 + 粤语 + 四川话 + ...                       │
│  │   专业词汇      │  财务术语、科目名称                                  │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  ┌─────────────────┐                                                   │
│  │   语义理解(NLU) │                                                    │
│  │   ├── 意图识别  │  记账 / 查询 / 报表 / 闲聊                          │
│  │   ├── 实体抽取  │  金额 / 日期 / 科目 / 对方                          │
│  │   ├── 槽位填充  │  多轮对话补全信息                                   │
│  │   └── 上下文管理│  对话历史、状态跟踪                                  │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  ┌─────────────────┐                                                   │
│  │   对话管理(DM)  │                                                    │
│  │   ├── 状态机    │  对话流程控制                                       │
│  │   ├── 策略选择  │  追问 / 确认 / 执行                                 │
│  │   └── 动作执行  │  调用业务 API                                       │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  ┌─────────────────┐                                                   │
│  │   响应生成(NLG) │  自然语言生成                                       │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  ┌─────────────────┐                                                   │
│  │   语音合成(TTS) │  Edge TTS / 阿里云                                  │
│  └─────────────────┘                                                   │
│          │                                                              │
│          ↓                                                              │
│  🔊 语音输出                                                             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.2 语音记账实现

```typescript
// 语音交互服务
class VoiceInteractionService {
  private asr: ASREngine;
  private nlu: NLUEngine;
  private dialogManager: DialogManager;
  private tts: TTSEngine;
  private financeAgent: FinanceAgent;

  // ASR 云服务配置
  asrConfig = {
    providers: {
      primary: 'aliyun',         // 主服务商：阿里云
      fallback: 'xunfei',        // 备用：讯飞
    },
    language: 'zh',
    sampleRate: 16000,
    enablePunctuation: true,
    enableITN: true,             // 数字/日期规范化
    enableDialect: true,         // 方言识别
    hotwords: [                  // 热词增强（提高财务术语准确率）
      '借方', '贷方', '应收账款', '应付账款',
      '管理费用', '销售费用', '财务费用',
      '银行存款', '库存现金', '主营业务收入',
      '增值税', '进项税', '销项税',
    ],
  };

  // 意图定义
  intents = [
    { name: 'create_voucher', examples: ['记一笔账', '我要记账', '录入凭证'] },
    { name: 'query_balance', examples: ['查余额', '账户余额多少', '还有多少钱'] },
    { name: 'query_report', examples: ['看报表', '利润多少', '这个月收入'] },
    { name: 'query_transaction', examples: ['查交易', '最近的支出', '上个月的费用'] },
    { name: 'confirm', examples: ['对的', '确认', '没问题', '可以'] },
    { name: 'cancel', examples: ['取消', '不对', '重来', '算了'] },
    { name: 'help', examples: ['帮助', '怎么用', '你能做什么'] },
  ];

  // 实体定义
  entities = [
    { name: 'amount', pattern: /(\d+(?:\.\d+)?)\s*(?:元|块|万|千)?/ },
    { name: 'date', pattern: /(?:今天|昨天|前天|\d{1,2}月\d{1,2}[日号]?)/ },
    { name: 'account', examples: ['银行存款', '现金', '管理费用'] },
    { name: 'counterparty', pattern: /(?:从|给|付给|收到).+?(?:的|公司|单位)/ },
    { name: 'category', examples: ['差旅费', '办公费', '餐费', '交通费'] },
  ];

  // 处理语音输入
  async processVoiceInput(audioStream: ReadableStream): Promise<VoiceResponse> {
    // 1. 语音识别
    const transcription = await this.asr.transcribe(audioStream);
    console.log('识别结果:', transcription.text);

    // 2. 语义理解
    const nluResult = await this.nlu.understand(transcription.text);
    console.log('意图:', nluResult.intent, '实体:', nluResult.entities);

    // 3. 对话管理
    const action = await this.dialogManager.decide(nluResult);

    // 4. 执行动作
    let response: string;
    let data: any;

    switch (action.type) {
      case 'execute':
        // 信息完整，执行业务逻辑
        data = await this.executeAction(action);
        response = this.generateResponse(action, data);
        break;

      case 'clarify':
        // 需要追问
        response = action.question;
        break;

      case 'confirm':
        // 需要确认
        response = `确认一下：${action.summary}，对吗？`;
        break;
    }

    // 5. 语音合成
    const audioResponse = await this.tts.synthesize(response);

    return {
      text: response,
      audio: audioResponse,
      data,
      dialogState: this.dialogManager.getState(),
    };
  }

  // 语音记账示例对话
  async voiceBookkeepingDemo() {
    // 用户: "帮我记一笔账"
    // 系统: "好的，请说明这笔交易的内容"

    // 用户: "今天收到客户张三付的货款五万块"
    // 系统: "我理解了：
    //        日期：今天
    //        收入：50000元
    //        对方：张三
    //        类型：收到货款
    //        建议分录：
    //        借：银行存款 50000
    //        贷：应收账款-张三 50000
    //        确认无误吗？"

    // 用户: "确认"
    // 系统: "凭证已创建，凭证号 2026-01-0042"
  }

  // 多轮对话状态机
  dialogStates = {
    idle: {
      on: {
        create_voucher: 'collecting_info',
        query_balance: 'querying',
        query_report: 'querying',
      },
    },
    collecting_info: {
      requiredSlots: ['amount', 'category'],
      optionalSlots: ['date', 'counterparty', 'description'],
      on: {
        slot_filled: 'confirming',
        cancel: 'idle',
      },
    },
    confirming: {
      on: {
        confirm: 'executing',
        cancel: 'idle',
        modify: 'collecting_info',
      },
    },
    executing: {
      on: {
        success: 'idle',
        error: 'error_handling',
      },
    },
  };
}

// 语音命令示例
const VOICE_COMMANDS = [
  // 记账类
  { voice: '记一笔办公费三百块', action: 'create_voucher', category: '办公费', amount: 300 },
  { voice: '今天收到货款五万', action: 'create_voucher', type: 'income', amount: 50000 },
  { voice: '付给供应商两万块材料款', action: 'create_voucher', type: 'expense', amount: 20000 },
  { voice: '报销差旅费一千二', action: 'create_expense', category: '差旅费', amount: 1200 },

  // 查询类
  { voice: '银行还有多少钱', action: 'query_balance', account: '银行存款' },
  { voice: '这个月利润多少', action: 'query_report', report: 'profit', period: 'this_month' },
  { voice: '张三还欠我们多少钱', action: 'query_receivable', customer: '张三' },

  // 报表类
  { voice: '念一下资产负债表', action: 'read_report', report: 'balance_sheet' },
  { voice: '本月销售额是多少', action: 'query_metric', metric: 'sales', period: 'this_month' },
];
```

### 7.3 移动端语音集成

```typescript
// React Native 语音模块
// mobile/src/features/voice/VoiceRecorder.tsx

import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Animated } from 'react-native';
import Voice from '@react-native-voice/voice';
import { useVoiceBookkeeping } from './useVoiceBookkeeping';

export const VoiceRecorder: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const { processVoice, suggestion, confirm, cancel } = useVoiceBookkeeping();

  useEffect(() => {
    Voice.onSpeechResults = (e) => {
      setTranscript(e.value?.[0] || '');
    };

    Voice.onSpeechEnd = async () => {
      setIsRecording(false);
      if (transcript) {
        await processVoice(transcript);
      }
    };

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [transcript]);

  const startRecording = async () => {
    setIsRecording(true);
    setTranscript('');
    await Voice.start('zh-CN');
  };

  const stopRecording = async () => {
    await Voice.stop();
    setIsRecording(false);
  };

  return (
    <View style={styles.container}>
      {/* 语音波形动画 */}
      {isRecording && <VoiceWaveform />}

      {/* 识别结果 */}
      <Text style={styles.transcript}>{transcript}</Text>

      {/* AI 建议 */}
      {suggestion && (
        <VoucherSuggestionCard
          suggestion={suggestion}
          onConfirm={confirm}
          onCancel={cancel}
        />
      )}

      {/* 录音按钮 */}
      <TouchableOpacity
        onPressIn={startRecording}
        onPressOut={stopRecording}
        style={[styles.recordButton, isRecording && styles.recording]}
      >
        <MicrophoneIcon size={32} color="white" />
        <Text style={styles.hint}>
          {isRecording ? '松开结束' : '按住说话'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// 语音记账 Hook
function useVoiceBookkeeping() {
  const [suggestion, setSuggestion] = useState<VoucherSuggestion | null>(null);
  const api = useApi();

  const processVoice = async (text: string) => {
    try {
      // 发送到后端处理
      const result = await api.post('/ai/voice/process', { text });
      setSuggestion(result.suggestion);

      // 播放语音反馈
      await playTTS(result.response);
    } catch (error) {
      await playTTS('抱歉，我没有理解，请再说一遍');
    }
  };

  const confirm = async () => {
    if (!suggestion) return;

    await api.post('/vouchers', suggestion.voucher);
    await playTTS(`凭证已创建，凭证号 ${suggestion.voucher.number}`);
    setSuggestion(null);
  };

  const cancel = () => {
    setSuggestion(null);
    playTTS('好的，已取消');
  };

  return { processVoice, suggestion, confirm, cancel };
}
```

---

## 8. 技术栈更新

### 8.1 AI 相关技术栈

| 模块 | 技术 | 说明 |
|------|------|------|
| **LLM 接入** | LangChain.js | 多模型统一接入 |
| **LLM 服务** | OpenAI / Claude / 通义 / 文心 / 智谱 | 线上API |
| **向量库** | 阿里云向量检索 / Pinecone | 云端向量服务 |
| **OCR** | 百度OCR / 腾讯OCR / 阿里云OCR | 云端OCR |
| **票据解析** | 百度智能文档 / 合合信息 | 专业票据识别 |
| **语音识别** | 阿里云ASR / 讯飞ASR / 腾讯ASR | 云端ASR |
| **语音合成** | 阿里云TTS / 讯飞TTS | 云端TTS |
| **联邦学习** | FATE Cloud / 蚂蚁摩斯 | 云端联邦学习 |
| **特征存储** | 云数据库 + Redis | 特征缓存 |

### 8.2 更新后的项目结构

```
smartbooks/
├── apps/
│   ├── api/                     # 后端 API
│   ├── web/                     # Web 前端
│   ├── mobile/                  # 移动端
│   └── desktop/                 # 桌面端
│
├── packages/
│   ├── ui/                      # UI 组件
│   ├── sdk/                     # SDK
│   └── types/                   # 类型定义
│
├── services/                    # AI 微服务 (新增)
│   ├── ai-gateway/              # AI 网关
│   │   ├── src/
│   │   │   ├── providers/       # LLM 提供商
│   │   │   ├── routing/         # 模型路由
│   │   │   └── cache/           # 结果缓存
│   │   └── Dockerfile
│   │
│   ├── ocr-service/             # OCR 服务
│   │   ├── src/
│   │   │   ├── engines/         # OCR 引擎
│   │   │   ├── parsers/         # 票据解析器
│   │   │   └── extractors/      # 实体抽取
│   │   └── Dockerfile
│   │
│   ├── voice-service/           # 语音服务
│   │   ├── src/
│   │   │   ├── asr/             # 语音识别
│   │   │   ├── nlu/             # 语义理解
│   │   │   ├── dialog/          # 对话管理
│   │   │   └── tts/             # 语音合成
│   │   └── Dockerfile
│   │
│   ├── learning-service/        # 学习服务
│   │   ├── src/
│   │   │   ├── self-learning/   # 自学习
│   │   │   ├── federated/       # 联邦学习
│   │   │   ├── training/        # 模型训练
│   │   │   └── inference/       # 模型推理
│   │   └── Dockerfile
│   │
│   └── bill-parser/             # 账单解析服务
│       ├── src/
│       │   ├── parsers/         # 各类账单解析器
│       │   └── classifiers/     # 交易分类器
│       └── Dockerfile
│
├── plugins/                     # 插件
│   ├── inventory/
│   ├── payroll/
│   └── ...
│
├── ai-config/                   # AI 配置 (新增)
│   ├── prompts/                 # Prompt 模板
│   │   ├── voucher_generation.txt
│   │   ├── financial_qa.txt
│   │   └── anomaly_detection.txt
│   ├── providers/               # 服务商配置
│   │   ├── llm.config.ts        # LLM API配置
│   │   ├── ocr.config.ts        # OCR API配置
│   │   └── voice.config.ts      # 语音API配置
│   └── rules/                   # 业务规则
│       ├── account_mapping.json
│       └── entity_extraction.json
│
├── docs/
├── docker/
└── scripts/
```

---

## 9. 商业化 AI 功能

### 9.1 AI 功能定价

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         AI 功能定价                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🆓 免费 AI 功能                                                         │
│  ├── 基础科目推荐（规则引擎）                                             │
│  ├── 简单票据识别（每月 50 张）                                          │
│  └── 基础语音记账（每月 100 次）                                         │
│                                                                         │
│  💎 专业版 AI 功能                                                       │
│  ├── 智能科目推荐（ML模型）                                              │
│  ├── 票据识别（每月 500 张）                                             │
│  ├── 语音记账（无限次）                                                  │
│  ├── 银行账单导入                                                        │
│  └── 基础财务问答                                                        │
│                                                                         │
│  🏆 企业版 AI 功能                                                       │
│  ├── 所有专业版功能                                                      │
│  ├── 票据识别（无限量）                                                  │
│  ├── 全平台账单导入                                                      │
│  ├── 高级财务 Agent                                                     │
│  ├── 自学习模型训练                                                      │
│  ├── 联邦学习参与                                                        │
│  ├── 异常检测预警                                                        │
│  └── 智能报表解读                                                        │
│                                                                         │
│  📦 按量付费                                                             │
│  ├── 票据识别：¥0.1/张（超出套餐后）                                     │
│  ├── LLM 问答：¥0.01/次                                                 │
│  ├── 语音识别：¥0.05/分钟                                               │
│  └── 高级报表：¥1/份                                                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 10. 总结

### 10.1 AI 能力矩阵

| 能力 | 技术 | 商业价值 |
|------|------|----------|
| **大模型对话** | GPT-4/Claude/Qwen | 自然语言记账、财务问答 |
| **智能识别** | OCR + LayoutLM | 票据自动录入 |
| **账单导入** | 多平台解析器 | 批量数据导入 |
| **语音交互** | Whisper + NLU | 移动端便捷记账 |
| **自学习** | ML Pipeline | 越用越准确 |
| **联邦学习** | FATE/Flower | 行业智慧共享 |

### 10.2 差异化优势

相比竞品：
- **Bigcapital**: 无 AI 功能
- **Akaunting**: 基础 OCR 插件
- **金蝶/用友**: 闭源、高价

SmartBooks AI 优势：
- ✅ 多模型支持（GPT-4/Claude/通义千问/文心一言/智谱）
- ✅ 国内外模型灵活切换，成本可控
- ✅ 全票据类型识别（云端OCR服务）
- ✅ 语音交互（方言支持，云端ASR）
- ✅ 自学习进化（越用越准）
- ✅ 联邦学习（隐私保护，数据不出域）
- ✅ 按需付费，无需GPU服务器

---

**文档版本**: v1.0
**创建日期**: 2026-01-13
