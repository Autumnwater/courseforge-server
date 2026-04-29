import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ContentController } from './content.controller';
import { CoursewareService } from './services/courseware.service';
import { LessonPlanService } from './services/lesson-plan.service';
import { ExportService } from './services/export.service';
import { AIModule } from '../ai/ai.module';
import { CoursewareProject, CoursewareProjectSchema } from './schemas/courseware-project.schema';
import { LessonPlan, LessonPlanSchema } from './schemas/lesson-plan.schema';
import { ExportRecord, ExportRecordSchema } from './schemas/export-record.schema';

@Module({
  imports: [
    ConfigModule,
    AIModule,
    MongooseModule.forFeature([
      { name: CoursewareProject.name, schema: CoursewareProjectSchema },
      { name: LessonPlan.name, schema: LessonPlanSchema },
      { name: ExportRecord.name, schema: ExportRecordSchema },
    ]),
  ],
  controllers: [ContentController],
  providers: [CoursewareService, LessonPlanService, ExportService],
  exports: [CoursewareService, LessonPlanService, ExportService],
})
export class ContentModule {}
