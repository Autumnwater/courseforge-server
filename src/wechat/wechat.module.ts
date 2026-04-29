import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WechatController } from './wechat.controller';
import { WechatService } from './wechat.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [ConfigModule, UserModule],
  controllers: [WechatController],
  providers: [WechatService],
  exports: [WechatService],
})
export class WechatModule {}
