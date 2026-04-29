import * as winston from 'winston';
import 'winston-daily-rotate-file';
import * as path from 'path';

export function createWinstonLogger(nodeEnv: string): winston.Logger {
  const transports: winston.transport[] = [
    new winston.transports.Console({
      format:
        nodeEnv === 'development'
          ? winston.format.combine(
              winston.format.colorize(),
              winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
              winston.format.printf(({ level, message, timestamp, ...metadata }) => {
                let msg = `${timestamp} [${level}]: ${message}`;
                if (Object.keys(metadata).length > 0) {
                  msg += ` ${JSON.stringify(metadata)}`;
                }
                return msg;
              }),
            )
          : winston.format.combine(
              winston.format.timestamp(),
              winston.format.json(),
            ),
    }),
  ];

  // 生产环境添加文件日志
  if (nodeEnv === 'production') {
    const logDir = path.join(process.cwd(), 'logs');

    transports.push(
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'application-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '14d',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
      }) as winston.transport,
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '30d',
        level: 'error',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
      }) as winston.transport,
    );
  }

  return winston.createLogger({
    level: nodeEnv === 'production' ? 'info' : 'debug',
    defaultMeta: { service: 'courseforge-server' },
    transports,
  });
}
