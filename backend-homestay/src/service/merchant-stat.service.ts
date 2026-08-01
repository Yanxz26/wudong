import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { HomestayEntity } from '../entity/homestay.entity';

/**
 * 商家统计服务
 */
@Provide()
export class MerchantStatService {
  @InjectEntityModel(HomestayEntity)
  homestayRepo: Repository<HomestayEntity>;

  /**
   * 商家经营数据看板
   */
  async dashboard(merchantId: number) {
    const homestays = await this.homestayRepo.find({
      where: { merchantId, isDeleted: 0 },
    });
    const homestayIds = homestays.map(h => h.id);

    // 民宿总数
    const totalHomestays = homestays.length;
    const approvedCount = homestays.filter(h => h.status === 1).length;
    const pendingCount = homestays.filter(h => h.status === 0).length;

    // 总评价数和平均评分
    const totalReviews = homestays.reduce((sum, h) => sum + h.reviewCount, 0);
    const avgRating = homestays.length > 0
      ? homestays.reduce((sum, h) => sum + Number(h.avgRating), 0) / homestays.length
      : 0;

    return {
      totalHomestays,
      approvedCount,
      pendingCount,
      totalReviews,
      avgRating: Math.round(avgRating * 10) / 10,
    };
  }
}
