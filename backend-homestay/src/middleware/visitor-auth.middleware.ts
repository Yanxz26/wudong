import { Inject, Middleware } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';
import { JwtService } from '@midwayjs/jwt';

/**
 * 游客认证中间件（可选鉴权）
 * 解析JWT但不强制要求，有token就注入用户信息
 */
@Middleware()
export class VisitorAuthMiddleware {
  @Inject()
  jwtService: JwtService;

  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const authHeader = ctx.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        try {
          const payload = await this.jwtService.verify(token) as any;
          ctx.user = payload;
        } catch {
          // Token无效，但游客模式允许继续
        }
      }
      await next();
    };
  }
}
