import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CoursewareProjectDocument = CoursewareProject & Document;

@Schema({ timestamps: true })
export class CoursewareProject {
  _id: Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  description: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  topic: string;

  @Prop({ required: true })
  gradeLevel: string;

  @Prop({ required: true })
  duration: number;

  @Prop({ type: [{ id: String, title: String, duration: Number, content: String, keyPoints: [String], activities: [String] }] })
  sections: Array<{
    id: string;
    title: string;
    duration: number;
    content: string;
    keyPoints: string[];
    activities: string[];
  }>;

  @Prop([String])
  suggestedMaterials: string[];

  @Prop({
    type: [{
      slideNumber: Number,
      title: String,
      subtitle: String,
      content: [String],
      speakerNotes: String,
      layout: String,
    }],
    default: [],
  })
  slides: Array<{
    slideNumber: number;
    title: string;
    subtitle?: string;
    content: string[];
    speakerNotes?: string;
    layout: string;
  }>;

  @Prop({ enum: ['draft', 'generating', 'completed', 'archived'], default: 'draft' })
  status: string;

  @Prop({ enum: ['education', 'business', 'minimal'], default: 'education' })
  designTheme: string;

  @Prop({ type: Date })
  generatedAt?: Date;
}

export const CoursewareProjectSchema = SchemaFactory.createForClass(CoursewareProject);

// 索引优化
CoursewareProjectSchema.index({ userId: 1, createdAt: -1 });
CoursewareProjectSchema.index({ status: 1 });
