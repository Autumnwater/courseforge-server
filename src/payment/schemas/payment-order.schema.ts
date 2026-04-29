import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentOrderDocument = PaymentOrder & Document;

@Schema({ timestamps: true })
export class PaymentOrder {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true })
  orderId: string;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  packageId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  credits: number;

  @Prop({ enum: ['alipay', 'wechat'], required: true })
  channel: string;

  @Prop({ enum: ['pending', 'paid', 'cancelled', 'refunded'], default: 'pending' })
  status: string;

  @Prop()
  paidAt?: Date;

  @Prop()
  thirdPartyOrderId?: string;
}

export const PaymentOrderSchema = SchemaFactory.createForClass(PaymentOrder);

PaymentOrderSchema.index({ userId: 1, createdAt: -1 });
PaymentOrderSchema.index({ status: 1 });
