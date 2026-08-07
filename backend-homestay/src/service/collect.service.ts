import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { HomestayCollectEntity } from '../entity/homestay-collect.entity';
import { LockService } from './lock.service';

/**
 * 民宿收藏服务
 */
@Provide()
export class CollectService {
  @InjectEntityModel(HomestayCollectEntity)
  collectRepo: Repository<HomestayCollectEntity>;

  @Inject()
  lockService: LockService;

  /**
   * 用户收藏民宿（分布式锁防并发重复）
   */
  async collect(userId: number, homestayId: number) {
    const lockKey = `collect:${userId}:${homestayId}`;
    const lockHandle = await this.lockService.acquire(lockKey, 5000);
    if (!lockHandle) {
      throw new Error('操作太频繁，请稍后重试');
    }

    try {
      // 查找包括软删除的记录（处理取消收藏后再收藏的情况）
      const existing = await this.collectRepo.findOne({
        where: { userId, homestayId },
      });

      if (existing) {
        if (existing.isDeleted === 0) return existing; // 已收藏，幂等
        // 之前取消过收藏，恢复
        existing.isDeleted = 0;
        return this.collectRepo.save(existing);
      }

      const collect = this.collectRepo.create({ userId, homestayId });
      return this.collectRepo.save(collect);
    } finally {
      await this.lockService.release(lockHandle);
    }
  }

  /**
   * 取消收藏
   */
  async uncollect(userId: number, homestayId: number) {
    const collect = await this.collectRepo.findOne({
      where: { userId, homestayId, isDeleted: 0 },
    });
    if (!collect) return null;
    collect.isDeleted = 1;
    return this.collectRepo.save(collect);
  }

  /**
   * 用户收藏列表
   */
  async userCollects(userId: number, page: number, pageSize: number) {
    const [list, total] = await this.collectRepo.findAndCount({
      where: { userId, isDeleted: 0 },
      relations: ['homestay'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  /**
   * 检查是否已收藏
   */
  async isCollected(userId: number, homestayId: number): Promise<boolean> {
    const count = await this.collectRepo.count({
      where: { userId, homestayId, isDeleted: 0 },
    });
    return count > 0;
  }
}
