import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  health(): { status: string; timestamp: string } {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  root(): { message: string; version: string } {
    return {
      message: 'Welcome to CourseForge API',
      version: '0.1.0',
    };
  }
}
