import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { HomestayReviewEntity } from '../entity/homestay-review.entity';
import { HomestayService } from './homestay.service';
import { LockService } from './lock.service';

/**
 * 民宿评价服务
 */
@Provide()
export class ReviewService {
  @InjectEntityModel(HomestayReviewEntity)
  reviewRepo: Repository<HomestayReviewEntity>;

  @Inject()
  homestayService: HomestayService;

  @Inject()
  lockService: LockService;

  /**
   * 民宿评价分页列表
   */
  async pageList(homestayId: number, page: number, pageSize: number) {
    const [list, total] = await this.reviewRepo.findAndCount({
      where: { homestayId, isDeleted: 0, status: 1 },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  /**
   * 创建评价（分布式锁防重复提交）
   */
  async create(userId: number, homestayId: number, data: {
    orderId: number;
    rating: number;
    content: string;
    images?: string[];
  }) {
    const lockKey = `review:create:${userId}:${data.orderId}`;
    const lockHandle = await this.lockService.acquire(lockKey, 10000);
    if (!lockHandle) {
      throw new Error('操作太频繁，请稍后重试');
    }

    try {
      // 锁内双检：检查是否已评价
      const existing = await this.reviewRepo.findOne({
        where: { userId, homestayId, orderId: data.orderId, isDeleted: 0 },
      });
      if (existing) throw new Error('该订单已评价过');

      const review = this.reviewRepo.create({
        userId,
        homestayId,
        orderId: data.orderId,
        rating: data.rating,
        content: data.content,
        images: data.images || [],
        status: 1,
      });
      const saved = await this.reviewRepo.save(review);

      // 更新民宿评分
      await this.homestayService.updateRating(homestayId);

      return saved;
    } finally {
      await this.lockService.release(lockHandle);
    }
  }

  /**
   * 商家回复评价
   */
  async merchantReply(reviewId: number, merchantId: number, reply: string) {
    const review = await this.reviewRepo.findOne({
      where: { id: reviewId, isDeleted: 0 },
    });
    if (!review) throw new Error('评价不存在');

    // 验证商家对该民宿的所有权
    const isOwner = await this.homestayService.checkOwnership(
      review.homestayId, merchantId
    );
    if (!isOwner) throw new Error('无权回复该评价');

    review.merchantReply = reply;
    review.merchantReplyTime = new Date();
    return this.reviewRepo.save(review);
  }

  /**
   * 管理员隐藏/显示评价
   */
  async toggleStatus(reviewId: number, status: number) {
    const review = await this.reviewRepo.findOne({
      where: { id: reviewId, isDeleted: 0 },
    });
    if (!review) throw new Error('评价不存在');
    review.status = status;
    const saved = await this.reviewRepo.save(review);

    // 更新民宿评分
    await this.homestayService.updateRating(review.homestayId);

    return saved;
  }

  /**
   * 商家 — 查询需要回复的评价列表
   */
  async merchantReviews(merchantId: number, homestayIds: number[], page: number, pageSize: number) {
    // 过滤：仅保留真正属于该商家的民宿ID，防止越权查询
    const ownedIds = await this.homestayService.filterOwnedHomestayIds(
      merchantId, homestayIds
    );
    if (!ownedIds.length) {
      return { total: 0, page, pageSize, list: [] };
    }

    const qb = this.reviewRepo.createQueryBuilder('r')
      .where('r.homestay_id IN (:...ids)', { ids: ownedIds })
      .andWhere('r.is_deleted = 0')
      .orderBy('r.created_at', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { total, page, pageSize, list };
  }

  /**
   * 获取有评价的民宿列表（供评价筛选下拉用）
   */
  async getReviewHomestayOptions() {
    // 用原生 SQL 避免 TypeORM QueryBuilder 的 JOIN 问题
    const rows = await this.reviewRepo.query(
      `SELECT DISTINCT r.homestay_id as id, h.name
       FROM lodging_homestay_review r
       LEFT JOIN lodging_homestay h ON h.id = r.homestay_id AND h.is_deleted = 0
       WHERE r.is_deleted = 0 AND r.status = 1
       ORDER BY id`
    );
    return rows.filter((r: any) => r.name).map((r: any) => ({ id: Number(r.id), name: r.name }));
  }

  /**
   * 管理员 — 全部评价
   */
  async adminReviews(params: {
    homestayId?: number;
    status?: number;
    page: number;
    pageSize: number;
  }) {
    const { homestayId, status, page, pageSize } = params;
    const qb = this.reviewRepo.createQueryBuilder('r')
      .where('r.is_deleted = 0');

    if (homestayId) qb.andWhere('r.homestay_id = :homestayId', { homestayId });
    if (status !== undefined) qb.andWhere('r.status = :status', { status });
    qb.orderBy('r.created_at', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { total, page, pageSize, list };
  }
}
