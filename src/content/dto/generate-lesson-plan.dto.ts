import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateLessonPlanDto {
  @ApiProperty({ description: '学科名称', example: '语文' })
  @IsString()
  subject: string;

  @ApiProperty({ description: '教学主题', example: '春' })
  @IsString()
  topic: string;

  @ApiProperty({ description: '年级/班级', example: '七年级' })
  @IsString()
  gradeLevel: string;

  @ApiPropertyOptional({ description: '课时数', example: 2 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(8)
  periods?: number;

  @ApiPropertyOptional({ description: '教学重点（逗号分隔）' })
  @IsOptional()
  @IsString()
  keyPoints?: string;

  @ApiPropertyOptional({ description: '教学难点（逗号分隔）' })
  @IsOptional()
  @IsString()
  difficulties?: string;
}
