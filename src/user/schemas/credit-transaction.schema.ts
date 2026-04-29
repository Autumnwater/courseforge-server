import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CreditTransactionDocument = CreditTransaction & Document;

@Schema({ timestamps: true })
export class CreditTransaction {
  _id: Types.ObjectId;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ enum: ['recharge', 'consumption', 'refund', 'signup_bonus', 'promotion'], required: true })
  type: string;

  @Prop()
  description: string;

  @Prop()
  referenceId?: string;

  @Prop()
  balanceAfter: number;
}

export const CreditTransactionSchema = SchemaFactory.createForClass(CreditTransaction);

CreditTransactionSchema.index({ userId: 1, createdAt: -1 });
CreditTransactionSchema.index({ type: 1 });
