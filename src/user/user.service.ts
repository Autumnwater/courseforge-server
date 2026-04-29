import {
  Injectable,
  Logger,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';
import { CreditTransaction, CreditTransactionDocument } from './schemas/credit-transaction.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(CreditTransaction.name)
    private transactionModel: Model<CreditTransactionDocument>,
    private jwtService: JwtService,
  ) {}

  /**
   * 用户注册
   */
  async register(dto: RegisterDto): Promise<{ userId: string; token: string }> {
    // 检查用户是否已存在
    const existingUser = await this.userModel.findOne({
      $or: [{ email: dto.email }, { phone: dto.phone }],
    });

    if (existingUser) {
      throw new ConflictException('用户已存在');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 创建用户
    const user = new this.userModel({
      email: dto.email,
      phone: dto.phone,
      password: hashedPassword,
      nickname: dto.nickname || `用户${Date.now().toString().slice(-6)}`,
      credits: 10, // 新用户赠送 10 积分
    });

    await user.save();

    // 记录初始积分
    await this.recordCreditTransaction(
      user._id.toString(),
      10,
      'signup_bonus',
      '新用户注册奖励',
    );

    // 生成 token
    const token = this.generateToken(user._id.toString(), user.email);

    this.logger.log(`新用户注册: ${user.email}`);

    return {
      userId: user._id.toString(),
      token,
    };
  }

  /**
   * 用户登录
   */
  async login(dto: LoginDto): Promise<{ userId: string; token: string; nickname: string }> {
    const user = await this.userModel.findOne({
      $or: [{ email: dto.account }, { phone: dto.account }],
    });

    if (!user) {
      throw new UnauthorizedException('账号或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('账号或密码错误');
    }

    const token = this.generateToken(user._id.toString(), user.email);

    this.logger.log(`用户登录: ${user.email}`);

    return {
      userId: user._id.toString(),
      token,
      nickname: user.nickname,
    };
  }

  /**
   * 根据 ID 查找用户
   */
  async findById(userId: string): Promise<Partial<User>> {
    const user = await this.userModel.findById(userId).select('-password');
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return user;
  }

  /**
   * 获取积分余额
   */
  async getCreditBalance(userId: string): Promise<number> {
    const user = await this.userModel.findById(userId).select('credits');
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return user.credits;
  }

  /**
   * 扣除积分
   */
  async deductCredits(
    userId: string,
    amount: number,
    reason: string,
    referenceId?: string,
  ): Promise<boolean> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    if (user.credits < amount) {
      throw new UnauthorizedException('积分不足');
    }

    // 原子扣除积分
    const result = await this.userModel.findOneAndUpdate(
      { _id: userId, credits: { $gte: amount } },
      { $inc: { credits: -amount } },
      { new: true },
    );

    if (!result) {
      throw new UnauthorizedException('积分不足');
    }

    // 记录交易
    await this.recordCreditTransaction(
      userId,
      -amount,
      'consumption',
      reason,
      referenceId,
    );

    this.logger.log(`扣除积分: ${userId}, 金额: ${amount}, 原因: ${reason}`);
    return true;
  }

  /**
   * 增加积分
   */
  async addCredits(
    userId: string,
    amount: number,
    reason: string,
    referenceId?: string,
  ): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      $inc: { credits: amount },
    });

    await this.recordCreditTransaction(
      userId,
      amount,
      'recharge',
      reason,
      referenceId,
    );

    this.logger.log(`增加积分: ${userId}, 金额: ${amount}, 原因: ${reason}`);
  }

  /**
   * 获取积分消费历史
   */
  async getCreditHistory(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.transactionModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.transactionModel.countDocuments({ userId }),
    ]);

    return {
      list: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 生成 JWT Token
   */
  private generateToken(userId: string, email: string): string {
    return this.jwtService.sign({
      userId,
      email,
    });
  }

  /**
   * 记录积分交易
   */
  private async recordCreditTransaction(
    userId: string,
    amount: number,
    type: string,
    description: string,
    referenceId?: string,
  ): Promise<void> {
    const transaction = new this.transactionModel({
      userId,
      amount,
      type,
      description,
      referenceId,
      balanceAfter: await this.getCreditBalance(userId),
    });
    await transaction.save();
  }
}
