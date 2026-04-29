import { Module } from '@nestjs/common';
import { AIModelFactory } from './services/ai-model.factory';
import { SessionManager } from './services/session.manager';
import { ContentGenerationService } from './services/content-generation.service';
import { DocumentRendererService } from './services/document-renderer.service';

/**
 * AI 核心模块
 *
 * 集中管理 AI 相关服务：
 * - AIModelFactory: 模型工厂，管理多种 LLM  provider
 * - SessionManager: 对话会话管理
 * - ContentGenerationService: 内容生成服务
 * - DocumentRendererService: 文档渲染服务
 */
@Module({
  providers: [
    AIModelFactory,
    SessionManager,
    ContentGenerationService,
    DocumentRendererService,
  ],
  exports: [
    AIModelFactory,
    SessionManager,
    ContentGenerationService,
    DocumentRendererService,
  ],
})
export class AIModule {}
