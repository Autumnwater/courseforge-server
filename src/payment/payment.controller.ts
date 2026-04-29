import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaymentService } from './payment.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ResponseUtil } from '../common/utils/response.util';

@ApiTags('支付')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * 创建充值订单
   */
  @Post('order')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createOrder(@Body() dto: CreateOrderDto, @Request() req: any) {
    const result = await this.paymentService.createOrder(req.user.userId, dto);
    return ResponseUtil.success(result, '订单创建成功');
  }

  /**
   * 查询订单状态
   */
  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getOrderStatus(
    @Query('orderId') orderId: string,
    @Request() req: any,
  ) {
    const result = await this.paymentService.getOrderStatus(
      req.user.userId,
      orderId,
    );
    return ResponseUtil.success(result, '查询成功');
  }

  /**
   * 获取充值套餐
   */
  @Get('packages')
  async getPackages() {
    const packages = [
      { id: 'basic', name: '基础包', credits: 50, price: 10, originalPrice: 15 },
      { id: 'standard', name: '标准包', credits: 120, price: 20, originalPrice: 36 },
      { id: 'premium', name: '高级包', credits: 300, price: 45, originalPrice: 90 },
      { id: 'ultimate', name: '至尊包', credits: 800, price: 100, originalPrice: 240 },
    ];
    return ResponseUtil.success(packages, '获取成功');
  }
}
