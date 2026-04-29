import { Injectable, Logger } from '@nestjs/common';
import { PromptTemplate } from '@langchain/core/prompts';
import { JsonOutputParser } from '@langchain/core/output_parsers';
import { AIModelFactory } from './ai-model.factory';

export interface CoursewareOutlineInput {
  subject: string;
  topic: string;
  gradeLevel: string;
  duration: number;
  objectives?: string[];
  teachingStyle?: string;
}

export interface CoursewareOutlineOutput {
  title: string;
  description: string;
  sections: Array<{
    id: string;
    title: string;
    duration: number;
    content: string;
    keyPoints: string[];
    activities: string[];
  }>;
  totalDuration: number;
  suggestedMaterials: string[];
}

export interface SlideContentInput {
  sectionTitle: string;
  content: string;
  slideType: 'title' | 'content' | 'list' | 'diagram' | 'question' | 'summary';
  designTheme?: string;
}

export interface SlideContentOutput {
  title: string;
  subtitle?: string;
  bulletPoints: string[];
  speakerNotes: string;
  visualSuggestion: string;
  transition?: string;
}

/**
 * 内容生成服务
 *
 * 基于 LangChain 的课件内容生成
 */
@Injectable()
export class ContentGenerationService {
  private readonly logger = new Logger(ContentGenerationService.name);

  constructor(private aiModelFactory: AIModelFactory) {}

  /**
   * 生成课件大纲
   */
  async generateOutline(
    input: CoursewareOutlineInput,
  ): Promise<CoursewareOutlineOutput> {
    const startTime = Date.now();

    try {
      const prompt = PromptTemplate.fromTemplate(`
你是一位资深的教育内容设计师，擅长创建结构清晰、逻辑严密的课件大纲。

请根据以下信息生成一个完整的课件大纲：

【基本信息】
- 学科：{subject}
- 主题：{topic}
- 年级/难度：{gradeLevel}
- 课时：{duration} 分钟
- 教学目标：{objectives}
- 教学风格：{teachingStyle}

【输出要求】
1. 设计一个吸引人的课件标题
2. 将内容划分为 3-6 个教学环节
3. 每个环节包含：标题、时长、主要内容、重点难点、互动活动
4. 提供建议使用的教学素材清单

请以 JSON 格式返回，结构如下：
{{
  "title": "课件标题",
  "description": "课件简介",
  "sections": [
    {{
      "id": "section-1",
      "title": "环节标题",
      "duration": 10,
      "content": "主要内容描述",
      "keyPoints": ["重点1", "重点2"],
      "activities": ["互动活动1"]
    }}
  ],
  "totalDuration": 45,
  "suggestedMaterials": ["图片素材", "视频素材"]
}}
`);

      const parser = new JsonOutputParser<CoursewareOutlineOutput>();
      const model = this.aiModelFactory.createCreativeModel();
      const chain = prompt.pipe(model).pipe(parser);

      const result = await chain.invoke({
        subject: input.subject,
        topic: input.topic,
        gradeLevel: input.gradeLevel,
        duration: input.duration,
        objectives: (input.objectives || ['掌握核心概念', '培养思维能力']).join(', '),
        teachingStyle: input.teachingStyle || '互动式教学',
      });

      this.logger.log(`大纲生成完成，耗时 ${Date.now() - startTime}ms`);
      return result;
    } catch (error) {
      this.logger.error(`大纲生成失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 生成单页幻灯片内容
   */
  async generateSlideContent(
    input: SlideContentInput,
  ): Promise<SlideContentOutput> {
    const startTime = Date.now();

    try {
      const prompt = PromptTemplate.fromTemplate(`
你是一位专业的课件视觉设计师，擅长将教学内容转化为精美的幻灯片。

【当前环节】
标题：{sectionTitle}
内容：{content}
幻灯片类型：{slideType}
设计风格：{designTheme}

【设计原则】
- 标题简洁有力，不超过 15 字
- 要点清晰，每页 3-5 个 bullet points
- 提供演讲者备注，包含讲解要点
- 建议视觉元素，增强表现力

请以 JSON 格式返回：
{{
  "title": "幻灯片标题",
  "subtitle": "副标题（可选）",
  "bulletPoints": ["要点1", "要点2", "要点3"],
  "speakerNotes": "演讲者备注",
  "visualSuggestion": "建议的视觉元素描述",
  "transition": "切换效果建议"
}}
`);

      const parser = new JsonOutputParser<SlideContentOutput>();
      const model = this.aiModelFactory.createStructuredModel();
      const chain = prompt.pipe(model).pipe(parser);

      const result = await chain.invoke({
        sectionTitle: input.sectionTitle,
        content: input.content,
        slideType: input.slideType,
        designTheme: input.designTheme || '简约专业',
      });

      this.logger.log(`幻灯片内容生成完成，耗时 ${Date.now() - startTime}ms`);
      return result;
    } catch (error) {
      this.logger.error(`幻灯片内容生成失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 流式生成教案内容
   */
  async *streamLessonPlan(params: {
    subject: string;
    topic: string;
    gradeLevel: string;
  }): AsyncGenerator<string> {
    const prompt = PromptTemplate.fromTemplate(`
请撰写一份详细的教案：

【课程信息】
学科：{subject}
主题：{topic}
年级：{gradeLevel}

【教案结构】
1. 教学目标
2. 教学重难点
3. 教学准备
4. 教学过程（详细步骤）
5. 板书设计
6. 作业布置
7. 教学反思

请详细撰写每个部分的内容：
`);

    const model = this.aiModelFactory.createChatModel();
    const chain = prompt.pipe(model);

    const stream = await chain.stream({
      subject: params.subject,
      topic: params.topic,
      gradeLevel: params.gradeLevel,
    });

    for await (const chunk of stream) {
      const content = chunk.content?.toString() || '';
      if (content) {
        yield content;
      }
    }
  }
}
