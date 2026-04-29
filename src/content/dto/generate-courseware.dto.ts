import { IsString, IsNumber, IsOptional, IsArray, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateOutlineDto {
  @ApiProperty({ description: '学科名称', example: '数学' })
  @IsString()
  subject: string;

  @ApiProperty({ description: '教学主题', example: '二次函数' })
  @IsString()
  topic: string;

  @ApiProperty({ description: '年级/难度', example: '九年级' })
  @IsString()
  gradeLevel: string;

  @ApiProperty({ description: '课时（分钟）', example: 45 })
  @IsNumber()
  @Min(15)
  @Max(120)
  duration: number;

  @ApiPropertyOptional({ description: '教学目标', example: ['掌握概念', '培养思维'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  objectives?: string[];

  @ApiPropertyOptional({ description: '教学风格', example: '互动式' })
  @IsOptional()
  @IsString()
  teachingStyle?: string;
}

export class GenerateCoursewareDto {
  @ApiProperty({ description: '学科名称' })
  @IsString()
  subject: string;

  @ApiProperty({ description: '教学主题' })
  @IsString()
  topic: string;

  @ApiProperty({ description: '年级/难度' })
  @IsString()
  gradeLevel: string;

  @ApiProperty({ description: '课时（分钟）' })
  @IsNumber()
  duration: number;

  @ApiPropertyOptional({ description: '课件标题' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: '设计风格', enum: ['education', 'business', 'minimal'] })
  @IsOptional()
  @IsString()
  designTheme?: string;

  @ApiPropertyOptional({ description: '附加说明' })
  @IsOptional()
  @IsString()
  additionalNotes?: string;
}
