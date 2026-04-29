import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PaymentOrder, PaymentOrderDocument } from './schemas/payment-order.schema';
import { UserService } from '../user/user.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectModel(PaymentOrder.name)
    private orderModel: Model<PaymentOrderDocument>,
    private userService: UserService,
  ) {}

  /**
   * 创建订单
   */
  async createOrder(userId: string, dto: CreateOrderDto): Promise<{ orderId: string; payUrl?: string }> {
    // 套餐配置
    const packages = {
      basic: { credits: 50, price: 10 },
      standard: { credits: 120, price: 20 },
      premium: { credits: 300, price: 45 },
      ultimate: { credits: 800, price: 100 },
    };

    const pkg = packages[dto.packageId];
    if (!pkg) {
      throw new NotFoundException('套餐不存在');
    }

    // 生成订单号
    const orderId = `CF${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // 创建订单
    const order = new this.orderModel({
      orderId,
      userId,
      packageId: dto.packageId,
      amount: pkg.price,
      credits: pkg.credits,
      channel: dto.channel,
      status: 'pending',
    });

    await order.save();

    this.logger.log(`创建订单: ${orderId}, 用户: ${userId}, 金额: ${pkg.price}`);

    // TODO: 集成实际支付接口
    // 这里返回模拟的支付链接
    return {
      orderId,
      payUrl: `https://mock-payment.example.com/pay/${orderId}`,
    };
  }

  /**
   * 查询订单状态
   */
  async getOrderStatus(userId: string, orderId: string) {
    const order = await this.orderModel.findOne({ orderId, userId }).lean();

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return {
      orderId: order.orderId,
      status: order.status,
      amount: order.amount,
      credits: order.credits,
      channel: order.channel,
      createdAt: order.createdAt,
      paidAt: order.paidAt,
    };
  }

  /**
   * 处理支付回调
   */
  async handlePaymentCallback(orderId: string, thirdPartyOrderId: string, status: string): Promise<boolean> {
    const order = await this.orderModel.findOne({ orderId });

    if (!order) {
      this.logger.error(`订单不存在: ${orderId}`);
      return false;
    }

    if (order.status !== 'pending') {
      this.logger.warn(`订单状态非待支付: ${orderId}, 当前状态: ${order.status}`);
      return false;
    }

    if (status === 'success') {
      // 更新订单状态
      order.status = 'paid';
      order.paidAt = new Date();
      order.thirdPartyOrderId = thirdPartyOrderId;
      await order.save();

      // 增加用户积分
      await this.userService.addCredits(
        order.userId,
        order.credits,
        `充值订单: ${orderId}`,
        orderId,
      );

      this.logger.log(`订单支付成功: ${orderId}, 用户: ${order.userId}, 积分: ${order.credits}`);
      return true;
    }

    return false;
  }
}
