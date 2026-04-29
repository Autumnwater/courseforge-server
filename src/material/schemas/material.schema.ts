import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MaterialDocument = Material & Document;

@Schema({ timestamps: true })
export class Material {
  _id: Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ enum: ['image', 'video', 'audio', 'document', 'other'], required: true })
  type: string;

  @Prop()
  description?: string;

  @Prop([String])
  tags: string[];

  @Prop()
  url: string;

  @Prop({ type: Object })
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
  };
}

export const MaterialSchema = SchemaFactory.createForClass(Material);

MaterialSchema.index({ userId: 1, createdAt: -1 });
MaterialSchema.index({ type: 1 });
MaterialSchema.index({ tags: 1 });
