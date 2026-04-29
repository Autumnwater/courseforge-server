import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class WechatService {
  private readonly logger = new Logger(WechatService.name);
  private accessToken: string;
  private tokenExpiresAt: number;

  constructor(private configService: ConfigService) {}

  /**
   * 验证微信签名
   */
  verifySignature(signature: string, timestamp: string, nonce: string): boolean {
    const token = this.configService.get<string>('WECHAT_TOKEN') || '';
    const tmpArr = [token, timestamp, nonce].sort();
    const tmpStr = tmpArr.join('');
    const hash = crypto.createHash('sha1').update(tmpStr).digest('hex');
    return hash === signature;
  }

  /**
   * 微信登录
   */
  async login(code: string): Promise<{ openid: string; unionid?: string; token: string }> {
    const appId = this.configService.get<string>('WECHAT_APPID');
    const secret = this.configService.get<string>('WECHAT_SECRET');

    try {
      const response = await axios.get(
        `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${secret}&code=${code}&grant_type=authorization_code`,
      );

      const { openid, unionid, access_token } = response.data;

      // 获取用户信息
      const userInfo = await axios.get(
        `https://api.weixin.qq.com/sns/userinfo?access_token=${access_token}&openid=${openid}`,
      );

      // TODO: 创建或更新用户，生成 JWT
      const mockToken = 'mock_token_' + Date.now();

      return {
        openid,
        unionid,
        token: mockToken,
      };
    } catch (error) {
      this.logger.error(`微信登录失败: ${error.message}`);
      throw new Error('微信登录失败');
    }
  }

  /**
   * 获取 JS-SDK 配置
   */
  async getJsConfig(url: string): Promise<{
    appId: string;
    timestamp: number;
    nonceStr: string;
    signature: string;
  }> {
    const appId = this.configService.get<string>('WECHAT_APPID') || '';
    const timestamp = Math.floor(Date.now() / 1000);
    const nonceStr = this.generateNonceStr();
    const jsapiTicket = await this.getJsapiTicket();

    const signature = this.generateJsSignature(jsapiTicket, nonceStr, timestamp, url);

    return {
      appId,
      timestamp,
      nonceStr,
      signature,
    };
  }

  /**
   * 获取 Access Token
   */
  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const appId = this.configService.get<string>('WECHAT_APPID');
    const secret = this.configService.get<string>('WECHAT_SECRET');

    try {
      const response = await axios.get(
        `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${secret}`,
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiresAt = Date.now() + (response.data.expires_in - 300) * 1000;

      return this.accessToken;
    } catch (error) {
      this.logger.error(`获取 Access Token 失败: ${error.message}`);
      throw new Error('获取 Access Token 失败');
    }
  }

  /**
   * 获取 JSAPI Ticket
   */
  private async getJsapiTicket(): Promise<string> {
    const accessToken = await this.getAccessToken();

    try {
      const response = await axios.get(
        `https://api.weixin.qq.com/cgi-bin/ticket/getticket?access_token=${accessToken}&type=jsapi`,
      );

      return response.data.ticket;
    } catch (error) {
      this.logger.error(`获取 JSAPI Ticket 失败: ${error.message}`);
      throw new Error('获取 JSAPI Ticket 失败');
    }
  }

  /**
   * 生成随机字符串
   */
  private generateNonceStr(): string {
    return Math.random().toString(36).substr(2, 15);
  }

  /**
   * 生成 JS-SDK 签名
   */
  private generateJsSignature(
    jsapiTicket: string,
    nonceStr: string,
    timestamp: number,
    url: string,
  ): string {
    const str = `jsapi_ticket=${jsapiTicket}&noncestr=${nonceStr}&timestamp=${timestamp}&url=${url}`;
    return crypto.createHash('sha1').update(str).digest('hex');
  }
}
