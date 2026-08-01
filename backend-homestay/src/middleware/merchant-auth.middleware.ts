import { Inject, Middleware } from '@midwayjs/core';
import { Context, NextFunction } from '@midwayjs/koa';
import { JwtService } from '@midwayjs/jwt';

/**
 * 商家认证中间件
 * 强制要求JWT且角色为 merchant
 */
@Middleware()
export class MerchantAuthMiddleware {
  @Inject()
  jwtService: JwtService;

  resolve() {
    return async (ctx: Context, next: NextFunction) => {
      const authHeader = ctx.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        ctx.status = 401;
        ctx.body = { code: 401, message: '请先登录商家账号', data: null };
        return;
      }

      try {
        const token = authHeader.slice(7);
        const payload = await this.jwtService.verify(token) as any;

        if (payload.role !== 'merchant' && payload.role !== 'admin') {
          ctx.status = 403;
          ctx.body = { code: 403, message: '无商家权限', data: null };
          return;
        }

        ctx.user = payload;
        await next();
      } catch {
        ctx.status = 401;
        ctx.body = { code: 401, message: '登录已过期，请重新登录', data: null };
      }
    };
  }
}
