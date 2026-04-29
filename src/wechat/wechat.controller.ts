import { Controller, Get, Post, Query, Body, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WechatService } from './wechat.service';
import { ResponseUtil } from '../common/utils/response.util';

@ApiTags('微信')
@Controller('wechat')
export class WechatController {
  constructor(private readonly wechatService: WechatService) {}

  /**
   * 微信公众号验证
   */
  @Get('verify')
  async verify(
    @Query('signature') signature: string,
    @Query('timestamp') timestamp: string,
    @Query('nonce') nonce: string,
    @Query('echostr') echostr: string,
  ) {
    const isValid = this.wechatService.verifySignature(
      signature,
      timestamp,
      nonce,
    );

    if (isValid) {
      return echostr;
    }

    return '验证失败';
  }

  /**
   * 微信登录
   */
  @Post('login')
  async wechatLogin(@Body() body: { code: string }) {
    const result = await this.wechatService.login(body.code);
    return ResponseUtil.success(result, '登录成功');
  }

  /**
   * 获取 JS-SDK 配置
   */
  @Get('jsconfig')
  async getJsConfig(@Query('url') url: string) {
    const config = await this.wechatService.getJsConfig(url);
    return ResponseUtil.success(config, '获取成功');
  }
}
