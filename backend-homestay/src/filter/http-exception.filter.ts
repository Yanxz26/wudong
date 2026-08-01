import { Catch } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';

/**
 * 全局HTTP异常过滤器
 * 统一返回格式: { code, message, data }
 */
@Catch()
export class HttpExceptionFilter {
  async catch(err: any, ctx: Context) {
    const status = err.status || 500;
    const message = err.message || '服务器内部错误';

    ctx.status = status;
    ctx.body = {
      code: status,
      message,
      data: null,
    };

    // 记录错误日志（500级别）
    if (status >= 500) {
      console.error(`[${new Date().toISOString()}] ${ctx.method} ${ctx.url}`, {
        error: err.stack || err.message,
        body: ctx.request.body,
        params: ctx.params,
        query: ctx.query,
      });
    }
  }
}
