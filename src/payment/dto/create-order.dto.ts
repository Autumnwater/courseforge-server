import { IsString, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ description: '套餐ID', example: 'standard' })
  @IsString()
  packageId: string;

  @ApiProperty({ description: '支付渠道', enum: ['alipay', 'wechat'] })
  @IsEnum(['alipay', 'wechat'])
  channel: string;

  @ApiProperty({ description: '支付金额', example: 20 })
  @IsNumber()
  amount: number;
}
