import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, In, Between, MoreThan } from 'typeorm';
import { RoomCalendarEntity } from '../entity/room-calendar.entity';
import { RoomTypeEntity } from '../entity/room-type.entity';
import dayjs from 'dayjs';
import { LockService } from './lock.service';

/**
 * 房态日历服务 — 核心业务
 * 负责：房态查询、价格计算、库存扣减、批量日历管理
 */
@Provide()
export class CalendarService {
  @InjectEntityModel(RoomCalendarEntity)
  calendarRepo: Repository<RoomCalendarEntity>;

  @InjectEntityModel(RoomTypeEntity)
  roomTypeRepo: Repository<RoomTypeEntity>;

  @Inject()
  lockService: LockService;

  /**
   * 获取房型90天房态日历
   */
  async getCalendar(
    roomTypeId: number,
    startDate?: string,
    endDate?: string
  ) {
    const today = dayjs().format('YYYY-MM-DD');
    const start = startDate || today;
    const end = endDate || dayjs().add(90, 'day').format('YYYY-MM-DD');

    const calendars = await this.calendarRepo.find({
      where: {
        roomTypeId,
        date: Between(start, end),
        isDeleted: 0,
      },
      order: { date: 'ASC' },
    });

    return calendars.map(c => ({
      date: c.date,
      availableCount: c.availableCount,
      price: Number(c.price),
      status: c.status,
      label: this.getDateLabel(c.date, c.status, c.availableCount),
    }));
  }

  /**
   * 获取民宿所有房型的某日房态
   */
  async getHomestayCalendar(homestayId: number, startDate: string, endDate: string) {
    const calendars = await this.calendarRepo.find({
      where: {
        homestayId,
        date: Between(startDate, endDate),
        isDeleted: 0,
      },
      order: { date: 'ASC', roomTypeId: 'ASC' },
    });

    // 按房型ID分组
    const grouped: Record<number, any[]> = {};
    calendars.forEach(c => {
      if (!grouped[c.roomTypeId]) grouped[c.roomTypeId] = [];
      grouped[c.roomTypeId].push({
        date: c.date,
        availableCount: c.availableCount,
        price: Number(c.price),
        status: c.status,
      });
    });

    return grouped;
  }

  /**
   * 检查指定日期范围内是否有库存
   * @returns { available: boolean, dates: Array<{date, availableCount, price}> }
   */
  async checkAvailability(roomTypeId: number, checkIn: string, checkOut: string) {
    const dates = this.getDateRange(checkIn, checkOut);

    const calendars = await this.calendarRepo.find({
      where: {
        roomTypeId,
        date: In(dates),
        isDeleted: 0,
      },
      order: { date: 'ASC' },
    });

    const dateMap = new Map(calendars.map(c => [c.date, c]));

    const result = dates.map(date => {
      const cal = dateMap.get(date);
      return {
        date,
        availableCount: cal?.availableCount || 0,
        price: Number(cal?.price || 0),
        status: cal?.status || 0,
        isAvailable: cal ? cal.availableCount > 0 && cal.status === 1 : false,
      };
    });

    const available = result.every(d => d.isAvailable);

    return { available, dates: result };
  }

  /**
   * 预订扣减库存（在分布式锁保护下调用）
   * 使用 TypeORM 原子递减，额外检查 availableCount > 0
   */
  async decrementInventory(roomTypeId: number, checkIn: string, checkOut: string): Promise<boolean> {
    const dates = this.getDateRange(checkIn, checkOut);

    // 使用事务确保原子性
    const queryRunner = this.calendarRepo.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const date of dates) {
        // 原子递减，仅当 availableCount > 0 时才生效
        const result = await queryRunner.manager.decrement(
          RoomCalendarEntity,
          {
            roomTypeId,
            date,
            availableCount: MoreThan(0),
            status: 1,
          },
          'availableCount',
          1
        );

        // affected rows === 0 表示库存不足
        if (result.affected === 0) {
          await queryRunner.rollbackTransaction();
          return false;
        }

        // 如果扣减后库存为0，更新状态为售罄
        await queryRunner.manager.update(
          RoomCalendarEntity,
          { roomTypeId, date, availableCount: 0 },
          { status: 2 }
        );
      }

      await queryRunner.commitTransaction();
      return true;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 释放库存（取消订单/退款时调用）
   */
  async releaseInventory(roomTypeId: number, checkIn: string, checkOut: string): Promise<void> {
    const dates = this.getDateRange(checkIn, checkOut);

    const queryRunner = this.calendarRepo.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const date of dates) {
        await queryRunner.manager.increment(
          RoomCalendarEntity,
          { roomTypeId, date },
          'availableCount',
          1
        );
        // 恢复为可售状态
        await queryRunner.manager.update(
          RoomCalendarEntity,
          { roomTypeId, date },
          { status: 1 }
        );
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 商家 — 批量更新房态日历（价格/库存/状态），分布式锁防并发覆盖
   */
  async batchUpdate(
    homestayId: number,
    roomTypeId: number,
    updates: Array<{ date: string; price?: number; availableCount?: number; status?: number }>
  ) {
    const lockKey = `calendar-batch:${roomTypeId}`;
    const lockHandle = await this.lockService.acquire(lockKey, 15000);
    if (!lockHandle) {
      throw new Error('操作太频繁，请稍后重试');
    }

    try {
      const results = [];
      for (const update of updates) {
        const existing = await this.calendarRepo.findOne({
          where: { roomTypeId, date: update.date, isDeleted: 0 },
        });

        if (existing) {
          if (update.price !== undefined) existing.price = update.price;
          if (update.availableCount !== undefined) existing.availableCount = update.availableCount;
          if (update.status !== undefined) existing.status = update.status;
          results.push(await this.calendarRepo.save(existing));
        } else {
          const cal = this.calendarRepo.create({
            homestayId,
            roomTypeId,
            date: update.date,
            price: update.price || 0,
            availableCount: update.availableCount || 0,
            status: update.status || 1,
          });
          results.push(await this.calendarRepo.save(cal));
        }
      }
      return results;
    } finally {
      await this.lockService.release(lockHandle);
    }
  }

  /**
   * 批量生成房态日历（初始化90天）
   */
  async generateCalendar(
    homestayId: number,
    roomTypeId: number
  ) {
    const roomType = await this.roomTypeRepo.findOne({
      where: { id: roomTypeId, isDeleted: 0 },
    });
    if (!roomType) throw new Error('房型不存在');

    const today = dayjs().format('YYYY-MM-DD');
    const dates: Array<{ date: string; isWeekend: boolean }> = [];
    for (let i = 0; i < 90; i++) {
      const date = dayjs().add(i, 'day');
      const dayOfWeek = date.day();
      dates.push({
        date: date.format('YYYY-MM-DD'),
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      });
    }

    const entities = dates.map(d => {
      // 周末价格优先，否则用基础价
      let price = Number(roomType.basePrice);
      if (d.isWeekend && roomType.weekendPrice) {
        price = Number(roomType.weekendPrice);
      }

      return this.calendarRepo.create({
        homestayId,
        roomTypeId,
        date: d.date,
        price,
        availableCount: roomType.roomCount,
        status: 1,
      });
    });

    // 使用 INSERT ... ON DUPLICATE KEY UPDATE
    await this.calendarRepo.save(entities);
    return entities;
  }

  /**
   * 计算预订总价
   */
  async calculatePrice(roomTypeId: number, checkIn: string, checkOut: string) {
    const dates = this.getDateRange(checkIn, checkOut);
    const calendars = await this.calendarRepo.find({
      where: {
        roomTypeId,
        date: In(dates),
        isDeleted: 0,
      },
    });

    const dateMap = new Map(calendars.map(c => [c.date, c]));
    let totalPrice = 0;
    const breakdown: Array<{ date: string; price: number; isWeekend: boolean }> = [];

    dates.forEach(date => {
      const cal = dateMap.get(date);
      const dayOfWeek = dayjs(date).day();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const price = cal ? Number(cal.price) : 0;
      totalPrice += price;
      breakdown.push({ date, price, isWeekend });
    });

    return {
      nights: dates.length,
      totalPrice,
      breakdown,
      checkIn,
      checkOut,
    };
  }

  // ====== 私有工具方法 ======

  private getDateRange(checkIn: string, checkOut: string): string[] {
    const dates: string[] = [];
    const start = dayjs(checkIn);
    const end = dayjs(checkOut);
    const nights = end.diff(start, 'day');
    for (let i = 0; i < nights; i++) {
      dates.push(start.add(i, 'day').format('YYYY-MM-DD'));
    }
    return dates;
  }

  private getDateLabel(date: string, status: number, count: number): string {
    if (status === 0) return '关闭';
    if (status === 2 || count === 0) return '售罄';
    const dayOfWeek = dayjs(date).day();
    if (dayOfWeek === 0 || dayOfWeek === 6) return '周末';
    return '';
  }
}
