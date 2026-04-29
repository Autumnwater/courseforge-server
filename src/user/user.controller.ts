import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ResponseUtil } from '../common/utils/response.util';

@ApiTags('用户')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * 用户注册
   */
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const result = await this.userService.register(dto);
    return ResponseUtil.success(result, '注册成功');
  }

  /**
   * 用户登录
   */
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const result = await this.userService.login(dto);
    return ResponseUtil.success(result, '登录成功');
  }

  /**
   * 获取当前用户信息
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getProfile(@Request() req: any) {
    const user = await this.userService.findById(req.user.userId);
    return ResponseUtil.success(user, '获取成功');
  }

  /**
   * 获取用户积分余额
   */
  @Get('credits')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getCredits(@Request() req: any) {
    const credits = await this.userService.getCreditBalance(req.user.userId);
    return ResponseUtil.success({ credits }, '获取成功');
  }

  /**
   * 获取积分消费记录
   */
  @Get('credits/history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getCreditHistory(
    @Request() req: any,
    @Body() body: { page?: number; limit?: number },
  ) {
    const history = await this.userService.getCreditHistory(
      req.user.userId,
      body.page || 1,
      body.limit || 10,
    );
    return ResponseUtil.success(history, '获取成功');
  }
}
