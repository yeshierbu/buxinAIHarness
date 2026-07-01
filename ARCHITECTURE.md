# 系统架构

## 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| **后端框架** | Spring Boot 3.4.0 | Java 后端框架 |
| **AI 框架** | Spring AI 1.1.3 | AI 应用开发框架 |
| **前端框架** | Vue 3.5 + TypeScript | 前端 UI 框架 |
| **构建工具** | Maven (后端) / Vite 5.4 (前端) | 项目构建 |
| **模型接入** | Ollama (本地) / 阿里云 DashScope (云端) | LLM 模型接入 |
| **向量存储** | SimpleVectorStore (内存 + JSON 持久化) | RAG 向量库 |
| **数据存储** | 内存 + 本地文件 (PDF) | 当前方案；MySQL 依赖已预留 |
| **JDK** | 17 | Java 版本 |

## 系统分层设计

```mermaid
flowchart TB
    subgraph 前端层
        Frontend[Vue 3 前端<br>frontend/src/App.vue]
        ViteDev[Vite Dev Server<br>代理 /ai → 8080]
    end

    subgraph 接入层
        Controllers[控制器<br>Chat/Game/Pdf/Service/History]
    end

    subgraph 业务层
        ChatClients[多通道 ChatClient<br>chatClient/gameClient/pdfClient/serviceClient]
        Tools[工具调用<br>LocalLifeKbTools]
        PdfService[ChatPDF 服务<br>LocalChatPdfFileService]
    end

    subgraph 基础设施层
        ChatMemory[聊天记忆<br>MessageWindowChatMemory]
        VectorStore[向量存储<br>SimpleVectorStore]
        ChatHistoryRepo[会话历史<br>InMemoryChatHistoryRespository]
    end

    subgraph 外部服务
        Ollama[Ollama<br>localhost:11434]
        DashScope[阿里云 DashScope<br>text-embedding-v3 / qwen-max]
    end

    Frontend -->|API 请求| ViteDev
    ViteDev -->|代理转发| Controllers
    Controllers -->|调用| ChatClients
    ChatClients -->|工具调用| Tools
    ChatClients -->|检索| VectorStore
    Controllers -->|保存会话| ChatHistoryRepo
    ChatClients -->|对话记忆| ChatMemory
    ChatClients -->|本地模型| Ollama
    ChatClients -->|云端模型| DashScope
    PdfService -->|向量化| VectorStore
    PdfService -->|持久化| DashScope
```

## 核心组件说明

### 1. 多通道 ChatClient 设计
项目配置了 4 个独立的 ChatClient Bean：

- **chatClient** - 闲聊"布布"**: 基于 Ollama，支持本地模型
- **gameChatClient - 剧情游戏**: 基于 Ollama，使用长系统提示词
- **pdfChatClient - ChatPDF**: 基于 DashScope，集成 RAG 检索
- **serviceChatClient - 智能客服**: 基于 DashScope，支持工具调用

### 2. ChatPDF RAG 流程
1. PDF 上传 → 按页切分 → DashScope Embedding → 写入 SimpleVectorStore
2. 对话时 QuestionAnswerAdvisor 按 chat_id 过滤检索 → 注入上下文 → DashScope 生成回答

### 3. 数据持久化
- 聊天记忆：内存 InMemoryChatMemoryRepository（进程内，重启清空
- 向量库：SimpleVectorStore + JSON 持久化到 data/chatpdf/chat-pdf.json
- PDF 文件：data/chatpdf/pdfs/ 目录

### 4. API 端点
| 端点 | 说明 |
|------|------|
| /ai/chat | 普通闲聊 |
| /ai/game | 剧情游戏 |
| /ai/service | 智能客服 |
| /ai/pdf/upload/{chatId} | PDF 上传 |
| /ai/pdf/chat | PDF 对话 |
| /ai/history/{type} | 会话列表 |
| /ai/history/{type}/{chatId} | 会话历史 |
