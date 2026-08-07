import { Controller, Post, Get, Body, Param, Inject } from '@midwayjs/core';
import { ApiTags, ApiOperation } from '@midwayjs/swagger';
import { BookService } from '../service/book.service';
import { HomestayService } from '../service/homestay.service';
import { LockService } from '../service/lock.service';

/**
 * 内部服务间回调接口
 * 基础路径: /api/lodging/internal
 * 用于接收支付服务/订单服务的回调
 */
@ApiTags('内部回调')
@Controller('/api/lodging/internal')
export class InternalController {
  @Inject()
  bookService: BookService;

  @Inject()
  homestayService: HomestayService;

  @Inject()
  lockService: LockService;

  @Post('/order/callback')
  @ApiOperation({ summary: '订单状态变更回调（支付成功/取消/退款），分布式锁防重复处理' })
  async orderCallback(@Body() body: {
    orderId: number;
    status: string;      // paid / cancelled / refunded
    bizDetail: any;
  }) {
    // 基于订单ID的幂等锁，TTL=60秒，防止支付回调重复送达
    const lockKey = `order-callback:${body.orderId}`;
    const lockHandle = await this.lockService.acquire(lockKey, 60000);
    if (!lockHandle) {
      // 回调正在处理中，返回成功避免上游重试
      return { code: 200, message: 'duplicate callback ignored', data: null };
    }

    try {
      switch (body.status) {
        case 'paid':
          await this.bookService.confirmBooking(body.orderId);
          break;
        case 'cancelled':
        case 'refunded':
          await this.bookService.cancelBooking(body);
          break;
        default:
          break;
      }
      return { code: 200, message: 'success', data: null };
    } catch (err: any) {
      return { code: 500, message: err.message, data: null };
    } finally {
      await this.lockService.release(lockHandle);
    }
  }

  @Get('/homestay/:id/basic')
  @ApiOperation({ summary: '获取民宿基础信息（供订单等内部服务调用）' })
  async homestayBasic(@Param('id') id: number) {
    const homestay = await this.homestayService.internalDetail(id);
    if (!homestay) {
      return { code: 404, message: '民宿不存在', data: null };
    }
    // 仅返回基础信息
    const { name, address, coverImage, minPrice, avgRating } = homestay as any;
    return {
      code: 200,
      message: 'success',
      data: { id, name, address, coverImage, minPrice, avgRating },
    };
  }
}
