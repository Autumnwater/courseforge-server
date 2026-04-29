import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';

export type ProviderMode = 'openai' | 'azure' | 'anthropic' | 'local';

/**
 * AI 模型工厂
 *
 * 统一管理 LLM 模型创建，支持多 provider 切换
 */
@Injectable()
export class AIModelFactory {
  private readonly logger = new Logger(AIModelFactory.name);

  constructor(private configService: ConfigService) {}

  /**
   * 创建标准对话模型
   */
  createChatModel(): ChatOpenAI {
    const provider = this.configService.get<ProviderMode>('AI_PROVIDER') || 'openai';

    switch (provider) {
      case 'azure':
        return this.createAzureModel();
      case 'local':
        return this.createLocalModel();
      case 'openai':
      default:
        return this.createOpenAIModel();
    }
  }

  /**
   * 创建结构化输出模型（低温度）
   */
  createStructuredModel(): ChatOpenAI {
    const baseModel = this.createChatModel();
    return new ChatOpenAI({
      ...baseModel,
      temperature: 0.2,
      modelName: baseModel.modelName,
    });
  }

  /**
   * 创建创意生成模型（高温度）
   */
  createCreativeModel(): ChatOpenAI {
    const baseModel = this.createChatModel();
    return new ChatOpenAI({
      ...baseModel,
      temperature: 0.8,
      modelName: baseModel.modelName,
    });
  }

  private createOpenAIModel(): ChatOpenAI {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const model = this.configService.get<string>('OPENAI_MODEL') || 'gpt-4';
    const temperature = Number(this.configService.get<string>('OPENAI_TEMPERATURE')) || 0.7;
    const maxTokens = Number(this.configService.get<string>('OPENAI_MAX_TOKENS')) || 4000;

    if (!apiKey) {
      this.logger.warn('OPENAI_API_KEY 未配置');
    }

    return new ChatOpenAI({
      apiKey: apiKey || 'dummy-key',
      modelName: model,
      temperature,
      maxTokens,
    });
  }

  private createAzureModel(): ChatOpenAI {
    const apiKey = this.configService.get<string>('AZURE_OPENAI_KEY');
    const endpoint = this.configService.get<string>('AZURE_OPENAI_ENDPOINT');
    const deployment = this.configService.get<string>('AZURE_OPENAI_DEPLOYMENT');

    return new ChatOpenAI({
      apiKey: apiKey || 'dummy-key',
      modelName: deployment || 'gpt-4',
      temperature: 0.7,
      maxTokens: 4000,
      configuration: {
        baseURL: `${endpoint}/openai/deployments/${deployment}`,
        defaultQuery: { 'api-version': '2024-02-01' },
      },
    });
  }

  private createLocalModel(): ChatOpenAI {
    const baseURL = this.configService.get<string>('LOCAL_LLM_URL') || 'http://localhost:11434/v1';
    const model = this.configService.get<string>('LOCAL_LLM_MODEL') || 'llama2';

    this.logger.log(`使用本地模型: ${model}`);

    return new ChatOpenAI({
      apiKey: 'sk-local',
      modelName: model,
      temperature: 0.7,
      maxTokens: 4000,
      configuration: { baseURL },
    });
  }
}
