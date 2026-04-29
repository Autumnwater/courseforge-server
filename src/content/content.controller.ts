import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
  Res,
  Param,
  Query,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CoursewareService } from './services/courseware.service';
import { LessonPlanService } from './services/lesson-plan.service';
import { ExportService } from './services/export.service';
import { GenerateOutlineDto, GenerateCoursewareDto } from './dto/generate-courseware.dto';
import { GenerateLessonPlanDto } from './dto/generate-lesson-plan.dto';
import { ResponseUtil } from '../common/utils/response.util';

@Controller('content')
export class ContentController {
  constructor(
    private readonly coursewareService: CoursewareService,
    private readonly lessonPlanService: LessonPlanService,
    private readonly exportService: ExportService,
  ) {}

  /**
   * 生成课件大纲
   */
  @Post('outline')
  @UseGuards(JwtAuthGuard)
  async generateOutline(
    @Body() dto: GenerateOutlineDto,
    @Request() req: any,
  ) {
    const result = await this.coursewareService.generateOutline(
      req.user.userId,
      dto,
    );

    return ResponseUtil.success(result, '大纲生成成功');
  }

  /**
   * 生成完整课件
   */
  @Post('courseware')
  @UseGuards(JwtAuthGuard)
  async createCourseware(
    @Body() dto: GenerateCoursewareDto,
    @Request() req: any,
  ) {
    const result = await this.coursewareService.createProject(
      req.user.userId,
      dto,
    );

    return ResponseUtil.success(result, '课件创建成功');
  }

  /**
   * 获取课件项目列表
   */
  @Get('courseware')
  @UseGuards(JwtAuthGuard)
  async getCoursewareList(
    @Request() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const result = await this.coursewareService.getProjectList(
      req.user.userId,
      page,
      limit,
    );

    return ResponseUtil.success(result, '获取成功');
  }

  /**
   * 获取课件详情
   */
  @Get('courseware/:id')
  @UseGuards(JwtAuthGuard)
  async getCoursewareDetail(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    const result = await this.coursewareService.getProjectDetail(
      req.user.userId,
      id,
    );

    return ResponseUtil.success(result, '获取成功');
  }

  /**
   * 流式生成教案
   */
  @Post('lesson-plan/stream')
  @UseGuards(JwtAuthGuard)
  async streamLessonPlan(
    @Body() dto: GenerateLessonPlanDto,
    @Request() req: any,
    @Res() res: Response,
  ) {
    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      const generator = this.lessonPlanService.streamGenerate(
        req.user.userId,
        dto,
      );

      for await (const chunk of generator) {
        res.write(`data: ${JSON.stringify({ type: 'content', data: chunk })}
\n`);
        if (typeof (res as any).flush === 'function') {
          (res as any).flush();
        }
      }

      res.write(`data: ${JSON.stringify({ type: 'complete' })}
\n`);
      res.end();
    } catch (error) {
      res.write(
        `data: ${JSON.stringify({ type: 'error', message: error.message })}
\n`,
      );
      res.end();
    }

    req.on('close', () => {
      res.end();
    });
  }

  /**
   * 导出为 PPT
   */
  @Post('export/ppt/:projectId')
  @UseGuards(JwtAuthGuard)
  async exportToPPT(
    @Param('projectId') projectId: string,
    @Request() req: any,
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportToPPT(
      req.user.userId,
      projectId,
    );

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.buffer);
  }

  /**
   * 导出为 PDF
   */
  @Post('export/pdf/:projectId')
  @UseGuards(JwtAuthGuard)
  async exportToPDF(
    @Param('projectId') projectId: string,
    @Request() req: any,
    @Res() res: Response,
  ) {
    const result = await this.exportService.exportToPDF(
      req.user.userId,
      projectId,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.send(result.buffer);
  }

  /**
   * 获取用户的导出记录
   */
  @Get('exports')
  @UseGuards(JwtAuthGuard)
  async getExportRecords(
    @Request() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const result = await this.exportService.getExportRecords(
      req.user.userId,
      page,
      limit,
    );

    return ResponseUtil.success(result, '获取成功');
  }
}
