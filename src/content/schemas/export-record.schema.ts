import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ExportRecordDocument = ExportRecord & Document;

@Schema({ timestamps: true })
export class ExportRecord {
  _id: Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  projectId: string;

  @Prop({ required: true, enum: ['ppt', 'pdf', 'docx'] })
  format: string;

  @Prop({ required: true })
  filename: string;

  @Prop()
  fileUrl: string;

  @Prop()
  fileSize: number;

  @Prop({ enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' })
  status: string;

  @Prop()
  errorMessage?: string;

  @Prop({ type: Date })
  completedAt?: Date;
}

export const ExportRecordSchema = SchemaFactory.createForClass(ExportRecord);

ExportRecordSchema.index({ userId: 1, createdAt: -1 });
ExportRecordSchema.index({ status: 1 });
