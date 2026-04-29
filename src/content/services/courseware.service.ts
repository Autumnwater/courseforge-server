import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ContentGenerationService } from '../../ai/services/content-generation.service';
import { CoursewareProject, CoursewareProjectDocument } from '../schemas/courseware-project.schema';
import { GenerateOutlineDto, GenerateCoursewareDto } from '../dto/generate-courseware.dto';

@Injectable()
export class CoursewareService {
  private readonly logger = new Logger(CoursewareService.name);

  constructor(
    @InjectModel(CoursewareProject.name)
    private projectModel: Model<CoursewareProjectDocument>,
    private contentGenService: ContentGenerationService,
  ) {}

  /**
   * 生成课件大纲
   */
  async generateOutline(userId: string, dto: GenerateOutlineDto) {
    this.logger.log(`用户 ${userId} 请求生成大纲: ${dto.topic}`);

    const outline = await this.contentGenService.generateOutline({
      subject: dto.subject,
      topic: dto.topic,
      gradeLevel: dto.gradeLevel,
      duration: dto.duration,
      objectives: dto.objectives,
      teachingStyle: dto.teachingStyle,
    });

    return outline;
  }

  /**
   * 创建课件项目
   */
  async createProject(userId: string, dto: GenerateCoursewareDto) {
    this.logger.log(`创建课件项目: ${dto.topic}`);

    // 1. 生成大纲
    const outline = await this.contentGenService.generateOutline({
      subject: dto.subject,
      topic: dto.topic,
      gradeLevel: dto.gradeLevel,
      duration: dto.duration,
    });

    // 2. 创建项目
    const project = new this.projectModel({
      userId,
      title: dto.title || outline.title,
      description: outline.description,
      subject: dto.subject,
      topic: dto.topic,
      gradeLevel: dto.gradeLevel,
      duration: dto.duration,
      sections: outline.sections,
      suggestedMaterials: outline.suggestedMaterials,
      designTheme: dto.designTheme || 'education',
      status: 'generating',
    });

    await project.save();

    // 3. 异步生成幻灯片内容
    this.generateSlides(project._id.toString(), outline.sections).catch((err) => {
      this.logger.error(`生成幻灯片失败: ${err.message}`);
    });

    return {
      projectId: project._id,
      title: project.title,
      status: project.status,
      sections: outline.sections,
    };
  }

  /**
   * 生成幻灯片内容
   */
  private async generateSlides(projectId: string, sections: any[]) {
    const project = await this.projectModel.findById(projectId);
    if (!project) return;

    const slides = [];
    let slideNumber = 1;

    // 标题页
    slides.push({
      slideNumber: slideNumber++,
      title: project.title,
      subtitle: `${project.subject} - ${project.topic}`,
      content: [],
      layout: 'title',
    });

    // 为每个环节生成幻灯片
    for (const section of sections) {
      // 环节标题页
      slides.push({
        slideNumber: slideNumber++,
        title: section.title,
        subtitle: `预计时长: ${section.duration} 分钟`,
        content: [section.content],
        layout: 'content',
      });

      // 关键点页
      if (section.keyPoints && section.keyPoints.length > 0) {
        slides.push({
          slideNumber: slideNumber++,
          title: `${section.title} - 重点`,
          content: section.keyPoints,
          layout: 'list',
        });
      }

      // 互动活动页
      if (section.activities && section.activities.length > 0) {
        slides.push({
          slideNumber: slideNumber++,
          title: '课堂活动',
          content: section.activities,
          speakerNotes: '提醒学生积极参与',
          layout: 'list',
        });
      }
    }

    // 结束页
    slides.push({
      slideNumber: slideNumber,
      title: '谢谢观看',
      subtitle: '欢迎提问与讨论',
      content: [],
      layout: 'title',
    });

    project.slides = slides;
    project.status = 'completed';
    project.generatedAt = new Date();
    await project.save();

    this.logger.log(`项目 ${projectId} 幻灯片生成完成，共 ${slides.length} 页`);
  }

  /**
   * 获取项目列表
   */
  async getProjectList(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [projects, total] = await Promise.all([
      this.projectModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('title subject topic status createdAt duration')
        .lean(),
      this.projectModel.countDocuments({ userId }),
    ]);

    return {
      list: projects,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 获取项目详情
   */
  async getProjectDetail(userId: string, projectId: string) {
    const project = await this.projectModel.findOne({
      _id: projectId,
      userId,
    });

    if (!project) {
      throw new NotFoundException('课件项目不存在');
    }

    return project;
  }

  /**
   * 更新项目状态
   */
  async updateProjectStatus(projectId: string, status: string) {
    await this.projectModel.findByIdAndUpdate(projectId, { status });
  }
}
