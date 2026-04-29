import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as fs from 'fs/promises';
import * as path from 'path';
import { Material, MaterialDocument } from './schemas/material.schema';

@Injectable()
export class MaterialService {
  private readonly logger = new Logger(MaterialService.name);
  private readonly uploadDir = path.join(process.cwd(), 'uploads', 'materials');

  constructor(
    @InjectModel(Material.name)
    private materialModel: Model<MaterialDocument>,
  ) {
    // 确保上传目录存在
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      this.logger.error(`创建上传目录失败: ${error.message}`);
    }
  }

  /**
   * 上传素材
   */
  async uploadMaterial(
    userId: string,
    file: Express.Multer.File,
    description?: string,
    tags: string[] = [],
  ) {
    // 生成文件名
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
    const filepath = path.join(this.uploadDir, filename);

    // 保存文件
    await fs.writeFile(filepath, file.buffer);

    // 判断文件类型
    const type = this.getFileType(file.mimetype);

    // 创建记录
    const material = new this.materialModel({
      userId,
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      type,
      description,
      tags,
      url: `/uploads/materials/${filename}`,
    });

    await material.save();

    this.logger.log(`素材上传成功: ${material._id}, 用户: ${userId}`);

    return {
      id: material._id,
      filename: material.originalName,
      type: material.type,
      size: material.size,
      url: material.url,
      createdAt: material.createdAt,
    };
  }

  /**
   * 获取素材列表
   */
  async getMaterials(
    userId: string,
    page: number = 1,
    limit: number = 20,
    type?: string,
  ) {
    const skip = (page - 1) * limit;

    const query: any = { userId };
    if (type) {
      query.type = type;
    }

    const [materials, total] = await Promise.all([
      this.materialModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.materialModel.countDocuments(query),
    ]);

    return {
      list: materials,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 删除素材
   */
  async deleteMaterial(userId: string, materialId: string): Promise<void> {
    const material = await this.materialModel.findById(materialId);

    if (!material) {
      throw new NotFoundException('素材不存在');
    }

    if (material.userId !== userId) {
      throw new ForbiddenException('无权删除此素材');
    }

    // 删除文件
    const filepath = path.join(this.uploadDir, material.filename);
    try {
      await fs.unlink(filepath);
    } catch (error) {
      this.logger.warn(`删除文件失败: ${filepath}`);
    }

    // 删除记录
    await this.materialModel.findByIdAndDelete(materialId);

    this.logger.log(`素材删除成功: ${materialId}`);
  }

  /**
   * 判断文件类型
   */
  private getFileType(mimeType: string): string {
    if (mimeType.startsWith('image/')) {
      return 'image';
    }
    if (mimeType.startsWith('video/')) {
      return 'video';
    }
    if (mimeType.startsWith('audio/')) {
      return 'audio';
    }
    if (
      mimeType === 'application/pdf' ||
      mimeType.includes('document') ||
      mimeType.includes('word')
    ) {
      return 'document';
    }
    return 'other';
  }
}
