import { Provide, Inject } from '@midwayjs/core';
import { CalendarService } from './calendar.service';
import { LockService } from './lock.service';
import { OrderClient } from '../client/order.client';

/**
 * 预订服务层
 * 协调：库存检查 → 分布式锁 → 扣库存 → 调用公共订单服务
 */
@Provide()
export class BookService {
  @Inject()
  calendarService: CalendarService;

  @Inject()
  lockService: LockService;

  @Inject()
  orderClient: OrderClient;

  /**
   * 预订预览（不计锁，仅计算价格）
   */
  async preview(params: {
    roomTypeId: number;
    checkIn: string;
    checkOut: string;
    guestCount: number;
  }) {
    const { roomTypeId, checkIn, checkOut, guestCount } = params;

    // 检查库存
    const availability = await this.calendarService.checkAvailability(
      roomTypeId, checkIn, checkOut
    );

    // 计算价格
    const priceInfo = await this.calendarService.calculatePrice(
      roomTypeId, checkIn, checkOut
    );

    return {
      available: availability.available,
      unavailableDates: availability.dates.filter(d => !d.isAvailable).map(d => d.date),
      ...priceInfo,
      guestCount,
    };
  }

  /**
   * 提交预订
   * 流程：获取分布式锁 → 双检库存 → 扣库存 → 创建订单 → 释放锁
   */
  async submit(params: {
    userId: number;
    roomTypeId: number;
    homestayId: number;
    checkIn: string;
    checkOut: string;
    guestCount: number;
    guestInfo: {
      name: string;
      phone: string;
      idCard?: string;
    };
    remark?: string;
  }) {
    const { userId, roomTypeId, homestayId, checkIn, checkOut, guestCount, guestInfo, remark } = params;
    const lockKey = `booking:${roomTypeId}:${checkIn}:${checkOut}`;

    // 1. 获取分布式锁（Redis + Lua 脚本，防止跨实例超售）
    //    使用看门狗自动续期，防止业务耗时超过锁 TTL 导致锁提前释放
    const lockHandle = await this.lockService.acquireWithWatchdog(lockKey, 30000);
    if (!lockHandle) {
      throw new Error('预订太火爆了，请稍后重试');
    }

    try {
      // 2. 双检库存
      const availability = await this.calendarService.checkAvailability(
        roomTypeId, checkIn, checkOut
      );
      if (!availability.available) {
        throw new Error('所选日期库存不足');
      }

      // 3. 计算价格
      const priceInfo = await this.calendarService.calculatePrice(
        roomTypeId, checkIn, checkOut
      );

      // 4. 调用公共订单服务创建订单
      const order = await this.orderClient.createOrder({
        userId,
        bizType: 'lodging',
        bizId: homestayId,
        bizName: '民宿预订',
        bizDetail: {
          roomTypeId,
          homestayId,
          checkIn,
          checkOut,
          guestCount,
          guestInfo,
          remark,
          priceBreakdown: priceInfo.breakdown,
        },
        totalAmount: priceInfo.totalPrice,
      });

      // 5. 扣减库存
      const decremented = await this.calendarService.decrementInventory(
        roomTypeId, checkIn, checkOut
      );

      if (!decremented) {
        // 扣库存失败，取消订单
        await this.orderClient.cancelOrder(order.orderId, '库存不足');
        throw new Error('库存扣减失败，订单已取消');
      }

      return {
        orderId: order.orderId,
        orderSn: order.orderSn,
        totalPrice: priceInfo.totalPrice,
        nights: priceInfo.nights,
        checkIn,
        checkOut,
        status: order.status,
      };
    } finally {
      // 6. 释放锁
      await this.lockService.release(lockHandle);
    }
  }

  /**
   * 订单支付成功回调 — 确认预订
   */
  async confirmBooking(orderId: number) {
    // 支付成功后无需额外操作，库存已在提交时扣减
    // 可在此发送通知等
    return { success: true };
  }

  /**
   * 订单取消/退款 — 释放库存
   */
  async cancelBooking(orderData: {
    bizDetail: {
      roomTypeId: number;
      checkIn: string;
      checkOut: string;
    };
  }) {
    const { roomTypeId, checkIn, checkOut } = orderData.bizDetail;
    await this.calendarService.releaseInventory(roomTypeId, checkIn, checkOut);
    return { success: true };
  }
}
