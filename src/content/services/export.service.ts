import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DocumentRendererService } from '../../ai/services/document-renderer.service';
import { CoursewareProject, CoursewareProjectDocument } from '../schemas/courseware-project.schema';
import { ExportRecord, ExportRecordDocument } from '../schemas/export-record.schema';

@Injectable()
export class ExportService {
  private readonly logger = new Logger(ExportService.name);

  constructor(
    @InjectModel(CoursewareProject.name)
    private projectModel: Model<CoursewareProjectDocument>,
    @InjectModel(ExportRecord.name)
    private exportRecordModel: Model<ExportRecordDocument>,
    private documentRenderer: DocumentRendererService,
  ) {}

  /**
   * 导出为 PPT
   */
  async exportToPPT(
    userId: string,
    projectId: string,
  ): Promise<{ buffer: Buffer; filename: string }> {
    this.logger.log(`导出 PPT: ${projectId}`);

    const project = await this.projectModel.findOne({
      _id: projectId,
      userId,
    });

    if (!project) {
      throw new NotFoundException('课件项目不存在');
    }

    if (project.status !== 'completed') {
      throw new ForbiddenException('课件尚未生成完成');
    }

    // 创建导出记录
    const exportRecord = new this.exportRecordModel({
      userId,
      projectId,
      format: 'ppt',
      filename: `${project.title}.pptx`,
      status: 'processing',
    });
    await exportRecord.save();

    try {
      // 生成 PPT
      const slides = project.slides.map((slide) => ({
        title: slide.title,
        subtitle: slide.subtitle,
        content: slide.content,
        speakerNotes: slide.speakerNotes,
        layout: slide.layout as any,
      }));

      const buffer = await this.documentRenderer.generatePPT(slides, {
        title: project.title,
        theme: project.designTheme as any,
      });

      // 更新导出记录
      exportRecord.status = 'completed';
      exportRecord.fileSize = buffer.length;
      exportRecord.completedAt = new Date();
      await exportRecord.save();

      this.logger.log(`PPT 导出完成: ${exportRecord._id}`);

      return {
        buffer,
        filename: exportRecord.filename,
      };
    } catch (error) {
      exportRecord.status = 'failed';
      exportRecord.errorMessage = error.message;
      await exportRecord.save();
      throw error;
    }
  }

  /**
   * 导出为 PDF
   */
  async exportToPDF(
    userId: string,
    projectId: string,
  ): Promise<{ buffer: Buffer; filename: string }> {
    this.logger.log(`导出 PDF: ${projectId}`);

    const project = await this.projectModel.findOne({
      _id: projectId,
      userId,
    });

    if (!project) {
      throw new NotFoundException('课件项目不存在');
    }

    if (project.status !== 'completed') {
      throw new ForbiddenException('课件尚未生成完成');
    }

    // 创建导出记录
    const exportRecord = new this.exportRecordModel({
      userId,
      projectId,
      format: 'pdf',
      filename: `${project.title}.pdf`,
      status: 'processing',
    });
    await exportRecord.save();

    try {
      // 生成 PDF
      const pages = project.slides.map((slide, index) => ({
        title: slide.title,
        content: slide.content.join('\n'),
        pageNumber: index + 1,
      }));

      const buffer = await this.documentRenderer.generatePDF(pages, {
        title: project.title,
      });

      // 更新导出记录
      exportRecord.status = 'completed';
      exportRecord.fileSize = buffer.length;
      exportRecord.completedAt = new Date();
      await exportRecord.save();

      this.logger.log(`PDF 导出完成: ${exportRecord._id}`);

      return {
        buffer,
        filename: exportRecord.filename,
      };
    } catch (error) {
      exportRecord.status = 'failed';
      exportRecord.errorMessage = error.message;
      await exportRecord.save();
      throw error;
    }
  }

  /**
   * 获取导出记录列表
   */
  async getExportRecords(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.exportRecordModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('projectId', 'title')
        .lean(),
      this.exportRecordModel.countDocuments({ userId }),
    ]);

    return {
      list: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
