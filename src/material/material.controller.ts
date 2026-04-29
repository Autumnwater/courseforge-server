import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Request,
  UseGuards,
  Query,
  Param,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MaterialService } from './material.service';
import { ResponseUtil } from '../common/utils/response.util';

@ApiTags('素材管理')
@Controller('material')
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  /**
   * 上传素材
   */
  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadMaterial(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { description?: string; tags?: string },
    @Request() req: any,
  ) {
    const result = await this.materialService.uploadMaterial(
      req.user.userId,
      file,
      body.description,
      body.tags ? body.tags.split(',') : [],
    );
    return ResponseUtil.success(result, '上传成功');
  }

  /**
   * 获取素材列表
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getMaterials(
    @Request() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('type') type?: string,
  ) {
    const result = await this.materialService.getMaterials(
      req.user.userId,
      page,
      limit,
      type,
    );
    return ResponseUtil.success(result, '获取成功');
  }

  /**
   * 删除素材
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async deleteMaterial(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    await this.materialService.deleteMaterial(req.user.userId, id);
    return ResponseUtil.success(null, '删除成功');
  }
}
