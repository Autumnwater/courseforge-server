import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TemplateDocument = Template & Document;

@Schema({ timestamps: true })
export class Template {
  _id: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  coverImage: string;

  @Prop({ enum: ['education', 'business', 'academic', 'training', 'other'] })
  category: string;

  @Prop({ enum: ['minimal', 'colorful', 'professional', 'creative'] })
  style: string;

  @Prop({ type: Object })
  config: {
    colorScheme: {
      primary: string;
      secondary: string;
      background: string;
      text: string;
    };
    fontScheme: {
      heading: string;
      body: string;
    };
    slideLayouts: Array<{
      type: string;
      name: string;
      thumbnail: string;
    }>;
  };

  @Prop({ default: 0 })
  usageCount: number;

  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: false })
  isRecommended: boolean;

  @Prop({ default: true })
  isPublic: boolean;

  @Prop()
  createdBy: string;

  @Prop({ default: 0 })
  price: number;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);

TemplateSchema.index({ category: 1 });
TemplateSchema.index({ style: 1 });
TemplateSchema.index({ isRecommended: 1 });
TemplateSchema.index({ isPublic: 1 });
