import { Provide, Inject } from '@midwayjs/core';
import { RedisService } from '@midwayjs/redis';

/**
 * Redis缓存管理服务
 *
 * 缓存策略:
 * - 民宿列表: 5分钟 (lodging:list:*)
 * - 民宿详情: 10分钟 (lodging:detail:*)
 * - 房型信息: 10分钟 (lodging:room_types:*)
 * - 房态日历: 5分钟 (lodging:calendar:*)
 * - 民宿设施: 1小时 (lodging:facilities:*)
 *
 * 缓存更新策略: 写操作后主动删除相关key
 */
@Provide()
export class CacheService {
  @Inject()
  redisService: RedisService;

  // ====== 缓存读取 ======

  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.redisService.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  // ====== 缓存写入 ======

  async set(key: string, value: any, ttlSeconds: number = 300): Promise<void> {
    try {
      await this.redisService.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      console.error(`[Cache] 写入失败: ${key}`, err);
    }
  }

  // ====== 缓存删除 ======

  async del(key: string): Promise<void> {
    try {
      await this.redisService.del(key);
    } catch (err) {
      console.error(`[Cache] 删除失败: ${key}`, err);
    }
  }

  /**
   * 按前缀批量删除（用于缓存清理）
   */
  async delByPrefix(prefix: string): Promise<void> {
    try {
      const keys = await this.redisService.keys(`${prefix}*`);
      if (keys.length > 0) {
        await this.redisService.del(...keys);
      }
    } catch (err) {
      console.error(`[Cache] 批量删除失败: ${prefix}`, err);
    }
  }

  // ====== 业务缓存辅助方法 ======

  /**
   * 获取或设置缓存（Cache-Aside模式）
   */
  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttlSeconds: number = 300
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const data = await fetchFn();
    if (data !== null && data !== undefined) {
      await this.set(key, data, ttlSeconds);
    }
    return data;
  }

  // ====== 缓存Key生成 ======

  cacheKeys = {
    homestayList: (params: string) => `list:${params}`,
    homestayDetail: (id: number) => `detail:${id}`,
    roomTypes: (homestayId: number) => `room_types:${homestayId}`,
    calendar: (roomTypeId: number) => `calendar:${roomTypeId}`,
    facilities: (homestayId: number) => `facilities:${homestayId}`,
    reviews: (homestayId: number, page: number) => `reviews:${homestayId}:${page}`,
  };

  // ====== 清理方法 ======

  async clearHomestayCache(homestayId: number) {
    await Promise.all([
      this.delByPrefix(`list:`),
      this.del(this.cacheKeys.homestayDetail(homestayId)),
      this.del(this.cacheKeys.roomTypes(homestayId)),
      this.del(this.cacheKeys.facilities(homestayId)),
    ]);
  }

  async clearCalendarCache(roomTypeId: number) {
    await this.del(this.cacheKeys.calendar(roomTypeId));
  }
}
