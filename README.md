# CourseForge - AI 课件创意工坊

🎓 **CourseForge** 是一个基于 AI 的智能课件生成平台，帮助教师和内容创作者快速生成高质量的教学课件（PPT/PDF）、教案和教学素材。

## ✨ 核心功能

### 1. AI 课件生成
- 根据学科、主题、年级自动生成课件大纲
- 智能生成幻灯片内容和视觉设计
- 支持多种教学风格（互动式、讲授式、探究式）

### 2. 教案生成
- 流式生成完整教案
- 包含教学目标、重难点、教学过程、板书设计
- 支持多课时教案

### 3. 多格式导出
- 一键导出为 PPT (PowerPoint)
- 导出为 PDF 格式
- 导出为 Word 文档（开发中）

### 4. 素材管理
- 上传和管理教学素材
- 支持图片、视频、音频、文档
- 标签分类管理

### 5. 模板市场
- 丰富的课件模板
- 按学科、风格分类
- 支持自定义模板

### 6. 积分系统
- 新用户赠送积分
- 积分充值（微信支付/支付宝）
- 生成课件消耗积分

## 🏗️ 技术架构

```
courseforge-server/
├── src/
│   ├── ai/                    # AI 核心模块
│   │   ├── ai-model.factory.ts    # 多 Provider AI 模型工厂
│   │   ├── session.manager.ts     # 对话会话管理
│   │   ├── content-generation.service.ts  # 内容生成
│   │   └── document-renderer.service.ts   # 文档渲染
│   ├── content/               # 课件内容模块
│   │   ├── courseware.service.ts      # 课件服务
│   │   ├── lesson-plan.service.ts     # 教案服务
│   │   ├── export.service.ts          # 导出服务
│   │   └── schemas/           # MongoDB Schema
│   ├── user/                  # 用户模块
│   ├── payment/               # 支付模块
│   ├── material/              # 素材管理模块
│   ├── template/              # 模板市场模块
│   ├── wechat/                # 微信相关
│   └── common/                # 公共模块
│       ├── filters/           # 异常过滤器
│       ├── interceptors/      # 拦截器
│       ├── middleware/        # 中间件
│       └── logger/            # 日志配置
└── ...
```

## 🛠️ 技术栈

- **后端框架**: NestJS 10.x
- **AI 框架**: LangChain 0.3.x
- **数据库**: MongoDB + Mongoose
- **认证**: JWT + Passport
- **文档生成**: PptxGenJS + pdf-lib
- **监控**: Prometheus + Grafana
- **日志**: Winston

## 🚀 快速开始

### 环境要求
- Node.js 18+
- MongoDB 5.0+
- pnpm / npm

### 安装

```bash
# 克隆项目
git clone <your-repo>
cd courseforge-server

# 安装依赖
pnpm install

# 复制环境变量
cp .env.example .env.local
# 编辑 .env.local，填入你的配置

# 启动开发服务器
pnpm run start:dev
```

### API 文档

启动服务后访问: http://localhost:3000/api/docs

## 📚 API 概览

### 用户相关
- `POST /user/register` - 用户注册
- `POST /user/login` - 用户登录
- `GET /user/profile` - 获取用户信息
- `GET /user/credits` - 获取积分余额

### 课件生成
- `POST /content/outline` - 生成课件大纲
- `POST /content/courseware` - 创建课件项目
- `GET /content/courseware` - 获取课件列表
- `GET /content/courseware/:id` - 获取课件详情

### 教案生成
- `POST /content/lesson-plan/stream` - 流式生成教案 (SSE)

### 导出功能
- `POST /content/export/ppt/:projectId` - 导出为 PPT
- `POST /content/export/pdf/:projectId` - 导出为 PDF

### 支付相关
- `GET /payment/packages` - 获取充值套餐
- `POST /payment/order` - 创建订单

### 素材管理
- `POST /material/upload` - 上传素材
- `GET /material` - 获取素材列表

### 模板市场
- `GET /template` - 获取模板列表
- `GET /template/:id` - 获取模板详情

## 🎨 核心业务流程

```
用户输入教学需求
    ↓
AI 生成课件大纲 (LangChain)
    ↓
生成幻灯片内容
    ↓
渲染为 PPT/PDF (PptxGenJS/pdf-lib)
    ↓
用户下载课件
```

## ⚙️ 配置说明

### AI Provider 配置

支持多种 AI Provider:

1. **OpenAI** (默认)
   ```
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-xxx
   OPENAI_MODEL=gpt-4
   ```

2. **Azure OpenAI**
   ```
   AI_PROVIDER=azure
   AZURE_OPENAI_KEY=xxx
   AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com
   ```

3. **本地模型 (Ollama)**
   ```
   AI_PROVIDER=local
   LOCAL_LLM_URL=http://localhost:11434/v1
   LOCAL_LLM_MODEL=llama2
   ```

## 📦 部署

### Docker 部署

```bash
# 构建镜像
docker build -t courseforge-server .

# 运行容器
docker run -d \
  -p 3000:3000 \
  --env-file .env.production \
  --name courseforge \
  courseforge-server
```

### PM2 部署

```bash
# 安装 PM2
npm install -g pm2

# 启动
pm2 start dist/main.js --name courseforge

# 保存配置
pm2 save
pm2 startup
```

## 📝 开发计划

- [x] 核心课件生成功能
- [x] 教案流式生成
- [x] PPT/PDF 导出
- [x] 用户和积分系统
- [x] 支付集成
- [x] 素材管理
- [x] 模板市场
- [ ] AI 智能配图
- [ ] 协作编辑
- [ ] 版本历史
- [ ] 数据分析

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 PR！

---

Made with ❤️ by CourseForge Team
