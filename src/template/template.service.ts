import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Template, TemplateDocument } from './schemas/template.schema';

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);

  constructor(
    @InjectModel(Template.name)
    private templateModel: Model<TemplateDocument>,
  ) {}

  /**
   * 获取模板列表
   */
  async getTemplates(
    page: number = 1,
    limit: number = 12,
    category?: string,
    style?: string,
  ) {
    const skip = (page - 1) * limit;

    const query: any = { isPublic: true };
    if (category) {
      query.category = category;
    }
    if (style) {
      query.style = style;
    }

    const [templates, total] = await Promise.all([
      this.templateModel
        .find(query)
        .sort({ isRecommended: -1, usageCount: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.templateModel.countDocuments(query),
    ]);

    return {
      list: templates,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 获取模板详情
   */
  async getTemplateDetail(templateId: string) {
    const template = await this.templateModel.findById(templateId).lean();

    if (!template) {
      throw new NotFoundException('模板不存在');
    }

    // 增加浏览量
    await this.templateModel.findByIdAndUpdate(templateId, {
      $inc: { viewCount: 1 },
    });

    return template;
  }

  /**
   * 获取推荐模板
   */
  async getRecommendTemplates() {
    const templates = await this.templateModel
      .find({ isPublic: true, isRecommended: true })
      .sort({ usageCount: -1 })
      .limit(6)
      .lean();

    return templates;
  }

  /**
   * 增加模板使用次数
   */
  async incrementUsage(templateId: string): Promise<void> {
    await this.templateModel.findByIdAndUpdate(templateId, {
      $inc: { usageCount: 1 },
    });
  }
}
