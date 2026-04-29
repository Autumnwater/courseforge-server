export class ResponseUtil {
  static success<T>(data: T, message: string = '操作成功') {
    return {
      code: 200,
      data,
      message,
    };
  }

  static error(message: string, code: number = 500) {
    return {
      code,
      data: null,
      message,
    };
  }
}
