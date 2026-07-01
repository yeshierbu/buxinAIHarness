# 项目编码规则

## Java 后端规则

### 包结构
- 入口类：`org.erbu.SpringAiApplication`
- Controller 控制器：`org.erbu.controller.*`
- Service 服务：`org.erbu.service.*`
- Config 配置：`org.erbu.config.*`
- Repository 仓库：`org.erbu.repository.*`
- 工具类：`org.erbu.pdf.*`, `org.erbu.service.tools.*`

### 代码风格
- 遵循 Spring Boot 标准编码规范
- 使用 `@Qualifier` 注入不同 ChatClient Bean
- 流式接口使用 `Flux<String>` + `produces = "text/html;charset=utf-8"`

### 配置规范
- 敏感信息（API Key）通过环境变量注入
- CORS 允许所有来源（开发环境）
- 文件上传最大 30MB，请求最大 40MB

## Vue 前端规则

### 文件结构
- 主入口：`frontend/src/App.vue`
- 构建配置：`frontend/vite.config.ts`
- 代理配置：Vite dev server 代理 `/ai` 到 `http://localhost:8080`

### 开发流程
- 先启动后端（8080 端口）
- 再启动前端：`cd frontend && npm run dev`

## Git 规则

- 不要提交敏感信息（DASHSCOPE_API_KEY）
- 数据目录 `data/` 已在 .gitignore 中
