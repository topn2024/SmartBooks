# AI 服务商配置指南

> 本系统所有AI能力均使用线上API服务，无需本地部署GPU服务器

---

## 1. LLM 大模型服务

### 推荐配置

| 服务商 | 模型 | 用途 | 价格参考 |
|--------|------|------|----------|
| **通义千问** (推荐) | qwen-max | 复杂财务分析 | ¥0.02/千tokens |
| **通义千问** | qwen-plus | 日常记账对话 | ¥0.004/千tokens |
| **智谱AI** | glm-4-flash | 快速响应场景 | ¥0.001/千tokens |
| **文心一言** | ernie-3.5 | 备用方案 | ¥0.008/千tokens |
| **OpenAI** | gpt-4o | 高质量需求 | $5/百万tokens |
| **Claude** | claude-3-haiku | 长文本处理 | $0.25/百万tokens |

### API 申请地址

```yaml
通义千问: https://dashscope.console.aliyun.com/
智谱AI:   https://open.bigmodel.cn/
文心一言: https://console.bce.baidu.com/qianfan/
OpenAI:   https://platform.openai.com/
Claude:   https://console.anthropic.com/
Moonshot: https://platform.moonshot.cn/
```

### 配置示例

```typescript
// .env 配置
LLM_PRIMARY_PROVIDER=qwen
LLM_FALLBACK_PROVIDER=zhipu

QWEN_API_KEY=sk-xxxxx
QWEN_MODEL=qwen-plus

ZHIPU_API_KEY=xxxxx.xxxxx
ZHIPU_MODEL=glm-4-flash

OPENAI_API_KEY=sk-xxxxx
OPENAI_MODEL=gpt-4o
```

---

## 2. OCR 票据识别服务

### 推荐配置

| 服务商 | 场景 | 价格参考 | 特点 |
|--------|------|----------|------|
| **百度OCR** | 增值税发票 | ¥0.1/张 | 发票专项准确率高 |
| **腾讯OCR** | 通用票据 | ¥0.1/张 | 覆盖面广 |
| **阿里云OCR** | 银行账单 | ¥0.08/张 | 成本较低 |
| **合合信息** | 复杂票据 | ¥0.15/张 | 专业票据处理 |

### API 申请地址

```yaml
百度OCR:  https://console.bce.baidu.com/ai/#/ai/ocr/overview/index
腾讯OCR:  https://console.cloud.tencent.com/ocr/overview
阿里云OCR: https://ai.aliyun.com/ocr
合合信息:  https://www.intsig.com/
```

### 推荐策略

```typescript
// 按票据类型选择服务商
const OCR_PROVIDER_MAP = {
  // 发票类 - 百度最准
  'vat_special_invoice': 'baidu',     // 增值税专用发票
  'vat_common_invoice': 'baidu',      // 增值税普通发票
  'electronic_invoice': 'baidu',       // 电子发票

  // 银行类 - 阿里成本低
  'bank_statement': 'aliyun',          // 银行对账单
  'bank_receipt': 'aliyun',            // 银行回单

  // 通用类 - 腾讯覆盖广
  'receipt': 'tencent',                // 收据
  'taxi_invoice': 'tencent',           // 出租车票
  'train_ticket': 'tencent',           // 火车票

  // 复杂类 - 合合专业
  'contract': 'heheinfo',              // 合同
  'handwritten': 'heheinfo',           // 手写单据
};
```

---

## 3. 语音服务

### ASR 语音识别

| 服务商 | 特点 | 价格参考 |
|--------|------|----------|
| **阿里云ASR** (推荐) | 支持方言、实时流式 | ¥1.8/小时 |
| **讯飞ASR** | 中文准确率高 | ¥2/小时 |
| **腾讯ASR** | 接入简单 | ¥1.6/小时 |

### TTS 语音合成

| 服务商 | 特点 | 价格参考 |
|--------|------|----------|
| **阿里云TTS** | 音色自然 | ¥2/万字符 |
| **讯飞TTS** | 多音色 | ¥3/万字符 |
| **Edge TTS** | 免费 | 免费 |

### API 申请地址

```yaml
阿里云语音: https://ai.aliyun.com/nls
讯飞语音:   https://www.xfyun.cn/
腾讯语音:   https://cloud.tencent.com/product/asr
```

---

## 4. 向量检索服务 (RAG)

### 推荐配置

| 服务商 | 特点 | 价格参考 |
|--------|------|----------|
| **阿里云向量检索** | 国内访问快 | ¥0.5/GB/月 |
| **Pinecone** | 功能强大 | $0.096/GB/月 |
| **腾讯云向量** | 成本较低 | ¥0.3/GB/月 |

### API 申请地址

```yaml
阿里云向量: https://www.aliyun.com/product/ai/dashvector
Pinecone:   https://www.pinecone.io/
腾讯云向量: https://cloud.tencent.com/product/vdb
```

---

## 5. 成本估算

### 小微企业月度成本参考（100笔/月）

| 服务 | 用量 | 成本 |
|------|------|------|
| LLM 对话 | 10万tokens | ¥4 |
| OCR 识别 | 100张票据 | ¥10 |
| 语音识别 | 1小时 | ¥2 |
| 向量存储 | 1GB | ¥0.5 |
| **合计** | - | **约 ¥17/月** |

### 中型企业月度成本参考（1000笔/月）

| 服务 | 用量 | 成本 |
|------|------|------|
| LLM 对话 | 100万tokens | ¥40 |
| OCR 识别 | 1000张票据 | ¥100 |
| 语音识别 | 10小时 | ¥20 |
| 向量存储 | 5GB | ¥2.5 |
| **合计** | - | **约 ¥163/月** |

---

## 6. 环境变量配置

```bash
# .env 完整配置示例

# ============ LLM 配置 ============
# 主服务商
LLM_PRIMARY_PROVIDER=qwen
QWEN_API_KEY=sk-xxxxxxxxxxxxxxxx
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_MODEL_CHAT=qwen-plus
QWEN_MODEL_ANALYSIS=qwen-max

# 备用服务商
LLM_FALLBACK_PROVIDER=zhipu
ZHIPU_API_KEY=xxxxxxxx.xxxxxxxx
ZHIPU_MODEL=glm-4-flash

# 可选：OpenAI（高质量需求）
OPENAI_API_KEY=sk-xxxxxxxx
OPENAI_MODEL=gpt-4o

# ============ OCR 配置 ============
# 百度OCR（发票）
BAIDU_OCR_API_KEY=xxxxxxxx
BAIDU_OCR_SECRET_KEY=xxxxxxxx

# 腾讯OCR（通用）
TENCENT_OCR_SECRET_ID=xxxxxxxx
TENCENT_OCR_SECRET_KEY=xxxxxxxx

# 阿里云OCR（银行）
ALIYUN_OCR_ACCESS_KEY=xxxxxxxx
ALIYUN_OCR_SECRET_KEY=xxxxxxxx

# ============ 语音配置 ============
# 阿里云语音
ALIYUN_ASR_ACCESS_KEY=xxxxxxxx
ALIYUN_ASR_SECRET_KEY=xxxxxxxx
ALIYUN_ASR_APP_KEY=xxxxxxxx

ALIYUN_TTS_ACCESS_KEY=xxxxxxxx
ALIYUN_TTS_SECRET_KEY=xxxxxxxx

# ============ 向量库配置 ============
VECTOR_DB_PROVIDER=dashvector
DASHVECTOR_API_KEY=xxxxxxxx
DASHVECTOR_ENDPOINT=https://xxx.dashvector.cn-hangzhou.aliyuncs.com

# ============ AI 功能开关 ============
AI_CHAT_ENABLED=true
AI_OCR_ENABLED=true
AI_VOICE_ENABLED=true
AI_SELF_LEARNING_ENABLED=true
AI_FEDERATED_LEARNING_ENABLED=false  # 需企业版
```

---

## 7. 服务商对比总结

### LLM 推荐

```
日常使用：通义千问 qwen-plus（性价比最高）
复杂分析：通义千问 qwen-max 或 GPT-4o
快速响应：智谱 glm-4-flash（最便宜）
```

### OCR 推荐

```
增值税发票：百度OCR（准确率最高）
银行账单：阿里云OCR（成本最低）
通用票据：腾讯OCR（覆盖最广）
```

### 语音推荐

```
语音识别：阿里云ASR（支持方言）
语音合成：Edge TTS（免费）或阿里云TTS
```

---

**提示**: 建议先申请通义千问 + 百度OCR + 阿里云语音，这三个服务可以覆盖90%的使用场景，且成本较低。
