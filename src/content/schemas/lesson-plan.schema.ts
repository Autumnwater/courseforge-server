import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LessonPlanDocument = LessonPlan & Document;

@Schema({ timestamps: true })
export class LessonPlan {
  _id: Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  topic: string;

  @Prop({ required: true })
  gradeLevel: string;

  @Prop({ default: 1 })
  periods: number;

  @Prop()
  content: string;

  @Prop({ type: Object })
  structure: {
    objectives?: string[];
    keyPoints?: string[];
    difficulties?: string[];
    preparation?: string[];
    procedure?: Array<{
      step: number;
      title: string;
      content: string;
      duration: number;
    }>;
    boardDesign?: string;
    homework?: string;
    reflection?: string;
  };

  @Prop({ enum: ['generating', 'completed', 'edited'], default: 'generating' })
  status: string;
}

export const LessonPlanSchema = SchemaFactory.createForClass(LessonPlan);

LessonPlanSchema.index({ userId: 1, createdAt: -1 });
LessonPlanSchema.index({ subject: 1, topic: 1 });
