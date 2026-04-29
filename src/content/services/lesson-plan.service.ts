import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ContentGenerationService } from '../../ai/services/content-generation.service';
import { LessonPlan, LessonPlanDocument } from '../schemas/lesson-plan.schema';
import { GenerateLessonPlanDto } from '../dto/generate-lesson-plan.dto';

@Injectable()
export class LessonPlanService {
  private readonly logger = new Logger(LessonPlanService.name);

  constructor(
    @InjectModel(LessonPlan.name)
    private lessonPlanModel: Model<LessonPlanDocument>,
    private contentGenService: ContentGenerationService,
  ) {}

  /**
   * 流式生成教案
   */
  async *streamGenerate(
    userId: string,
    dto: GenerateLessonPlanDto,
  ): AsyncGenerator<string> {
    this.logger.log(`开始流式生成教案: ${dto.topic}`);

    // 创建教案记录
    const lessonPlan = new this.lessonPlanModel({
      userId,
      subject: dto.subject,
      topic: dto.topic,
      gradeLevel: dto.gradeLevel,
      periods: dto.periods || 1,
      status: 'generating',
    });
    await lessonPlan.save();

    try {
      // 流式生成内容
      let fullContent = '';
      const generator = this.contentGenService.streamLessonPlan({
        subject: dto.subject,
        topic: dto.topic,
        gradeLevel: dto.gradeLevel,
      });

      for await (const chunk of generator) {
        fullContent += chunk;
        yield chunk;
      }

      // 更新教案记录
      lessonPlan.content = fullContent;
      lessonPlan.status = 'completed';
      await lessonPlan.save();

      this.logger.log(`教案生成完成: ${lessonPlan._id}`);
    } catch (error) {
      lessonPlan.status = 'failed';
      await lessonPlan.save();
      throw error;
    }
  }

  /**
   * 获取用户的教案列表
   */
  async getLessonPlanList(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [plans, total] = await Promise.all([
      this.lessonPlanModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('subject topic gradeLevel periods status createdAt')
        .lean(),
      this.lessonPlanModel.countDocuments({ userId }),
    ]);

    return {
      list: plans,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 获取教案详情
   */
  async getLessonPlanDetail(userId: string, planId: string) {
    const plan = await this.lessonPlanModel.findOne({
      _id: planId,
      userId,
    });

    if (!plan) {
      throw new Error('教案不存在');
    }

    return plan;
  }
}
