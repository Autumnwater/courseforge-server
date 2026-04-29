import { Logger } from '@nestjs/common';

export function LogAICall(operation: string) {
  const logger = new Logger('AICall');

  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now();
      const className = target.constructor.name;

      try {
        logger.log(`[${operation}] 开始调用 - ${className}.${propertyKey}`);

        const result = await originalMethod.apply(this, args);

        const duration = Date.now() - startTime;
        logger.log(`[${operation}] 调用成功 - 耗时: ${duration}ms`);

        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        logger.error(
          `[${operation}] 调用失败 - 耗时: ${duration}ms, 错误: ${error.message}`,
        );
        throw error;
      }
    };

    return descriptor;
  };
}
