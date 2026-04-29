import {
  Controller,
  Get,
  Request,
  UseGuards,
  Query,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TemplateService } from './template.service';
import { ResponseUtil } from '../common/utils/response.util';

@ApiTags('模板市场')
@Controller('template')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  /**
   * 获取模板列表
   */
  @Get()
  async getTemplates(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 12,
    @Query('category') category?: string,
    @Query('style') style?: string,
  ) {
    const result = await this.templateService.getTemplates(
      page,
      limit,
      category,
      style,
    );
    return ResponseUtil.success(result, '获取成功');
  }

  /**
   * 获取模板详情
   */
  @Get(':id')
  async getTemplateDetail(@Param('id') id: string) {
    const result = await this.templateService.getTemplateDetail(id);
    return ResponseUtil.success(result, '获取成功');
  }

  /**
   * 获取模板分类
   */
  @Get('categories/list')
  async getCategories() {
    const categories = [
      { id: 'education', name: '教育教学', icon: 'book' },
      { id: 'business', name: '商务汇报', icon: 'briefcase' },
      { id: 'academic', name: '学术报告', icon: 'graduation-cap' },
      { id: 'training', name: '培训课件', icon: 'chalkboard-teacher' },
      { id: 'other', name: '其他', icon: 'folder' },
    ];
    return ResponseUtil.success(categories, '获取成功');
  }

  /**
   * 获取推荐模板
   */
  @Get('recommend/list')
  async getRecommendTemplates() {
    const result = await this.templateService.getRecommendTemplates();
    return ResponseUtil.success(result, '获取成功');
  }
}
