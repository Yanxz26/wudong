import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, Like, Between, MoreThan, In } from 'typeorm';
import { HomestayEntity } from '../entity/homestay.entity';
import { HomestayImageEntity } from '../entity/homestay-image.entity';
import { HomestayFacilityEntity } from '../entity/homestay-facility.entity';
import { RoomTypeEntity } from '../entity/room-type.entity';
import { HomestayCheckinRuleEntity } from '../entity/homestay-checkin-rule.entity';

/**
 * 民宿服务层
 */
@Provide()
export class HomestayService {
  @InjectEntityModel(HomestayEntity)
  homestayRepo: Repository<HomestayEntity>;

  @InjectEntityModel(HomestayImageEntity)
  imageRepo: Repository<HomestayImageEntity>;

  @InjectEntityModel(HomestayFacilityEntity)
  facilityRepo: Repository<HomestayFacilityEntity>;

  @InjectEntityModel(RoomTypeEntity)
  roomTypeRepo: Repository<RoomTypeEntity>;

  @InjectEntityModel(HomestayCheckinRuleEntity)
  checkinRepo: Repository<HomestayCheckinRuleEntity>;

  /**
   * 民宿分页列表（游客端，仅返回已上架）
   */
  async pageList(params: {
    city?: string;
    district?: string;
    village?: string;
    minPrice?: number;
    maxPrice?: number;
    guests?: number;
    checkIn?: string;
    checkOut?: string;
    facilities?: string[];
    keyword?: string;
    page: number;
    pageSize: number;
    sort?: 'price_asc' | 'price_desc' | 'rating_desc' | 'default';
  }) {
    const { city, district, village, minPrice, maxPrice, keyword, page, pageSize, sort } = params;

    const qb = this.homestayRepo.createQueryBuilder('h')
      .where('h.isDeleted = 0')
      .andWhere('h.status = 1'); // 仅已上架

    if (city) qb.andWhere('h.city LIKE :city', { city: `%${city}%` });
    if (district) qb.andWhere('h.district LIKE :district', { district: `%${district}%` });
    if (village) qb.andWhere('h.village LIKE :village', { village: `%${village}%` });
    if (minPrice) qb.andWhere('h.minPrice >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('h.minPrice <= :maxPrice', { maxPrice });
    if (keyword) {
      qb.andWhere('(h.name LIKE :kw OR h.address LIKE :kw OR h.description LIKE :kw)', { kw: `%${keyword}%` });
    }

    // 排序
    switch (sort) {
      case 'price_asc': qb.orderBy('h.minPrice', 'ASC'); break;
      case 'price_desc': qb.orderBy('h.minPrice', 'DESC'); break;
      case 'rating_desc': qb.orderBy('h.avgRating', 'DESC'); break;
      default: qb.orderBy('h.id', 'DESC'); break;
    }

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { total, page, pageSize, list };
  }

  /**
   * 民宿详情（含房型/图片/设施/规则）
   */
  async detail(id: number) {
    const homestay = await this.homestayRepo.findOne({
      where: { id, isDeleted: 0, status: 1 }, // 仅返回已上架的民宿
    });
    if (!homestay) return null;

    return this.buildDetail(homestay);
  }

  /**
   * 民宿详情（内部调用，不限状态）
   */
  async internalDetail(id: number) {
    const homestay = await this.homestayRepo.findOne({
      where: { id, isDeleted: 0 }, // 不限制status
    });
    if (!homestay) return null;

    return this.buildDetail(homestay);
  }

  /**
   * 构建民宿详情（含关联数据）
   */
  private async buildDetail(homestay: HomestayEntity) {
    const id = homestay.id;
    const [images, facilities, roomTypes, checkinRule] = await Promise.all([
      this.imageRepo.find({
        where: { homestayId: id, isDeleted: 0 },
        order: { sortOrder: 'ASC' },
      }),
      this.facilityRepo.find({
        where: { homestayId: id, isDeleted: 0 },
      }),
      this.roomTypeRepo.find({
        where: { homestayId: id, isDeleted: 0 },
        order: { sortOrder: 'ASC' },
      }),
      this.checkinRepo.findOne({ where: { homestayId: id, isDeleted: 0 } }),
    ]);

    return {
      ...homestay,
      images,
      facilities,
      roomTypes,
      checkinRule,
      reviewSummary: {
        avgRating: homestay.avgRating,
        count: homestay.reviewCount,
      },
    };
  }

  /**
   * 商家 — 创建民宿
   */
  async create(merchantId: number, data: Partial<HomestayEntity>) {
    const homestay = this.homestayRepo.create({
      ...data,
      merchantId,
      status: 0, // 待审核
    });
    return this.homestayRepo.save(homestay);
  }

  /**
   * 商家 — 更新民宿
   */
  async update(id: number, merchantId: number, data: Partial<HomestayEntity>) {
    const homestay = await this.homestayRepo.findOne({
      where: { id, merchantId, isDeleted: 0 },
    });
    if (!homestay) return null;
    Object.assign(homestay, data);
    return this.homestayRepo.save(homestay);
  }

  /**
   * 商家 — 上下架
   */
  async toggleStatus(id: number, merchantId: number, status: number) {
    const homestay = await this.homestayRepo.findOne({
      where: { id, merchantId, isDeleted: 0 },
    });
    if (!homestay) return null;
    homestay.status = status;
    return this.homestayRepo.save(homestay);
  }

  /**
   * 商家 — 获取自己的民宿列表
   */
  async merchantList(merchantId: number, page: number, pageSize: number) {
    const [list, total] = await this.homestayRepo.findAndCount({
      where: { merchantId, isDeleted: 0 },
      order: { id: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  /**
   * 平台管理员 — 获取全部民宿（含各状态）
   */
  async adminList(params: {
    status?: number;
    keyword?: string;
    page: number;
    pageSize: number;
    city?: string;
  }) {
    const { status, keyword, page, pageSize, city } = params;
    const qb = this.homestayRepo.createQueryBuilder('h')
      .where('h.isDeleted = 0');

    if (status !== undefined && status !== null) {
      qb.andWhere('h.status = :status', { status });
    }
    if (city) qb.andWhere('h.city LIKE :city', { city: `%${city}%` });
    if (keyword) {
      qb.andWhere('(h.name LIKE :kw OR h.address LIKE :kw)', { kw: `%${keyword}%` });
    }
    qb.orderBy('h.id', 'DESC');

    const [list, total] = await qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { total, page, pageSize, list };
  }

  /**
   * 平台管理员 — 审核民宿
   */
  async audit(id: number, status: number, remark: string) {
    const homestay = await this.homestayRepo.findOne({
      where: { id, isDeleted: 0 },
    });
    if (!homestay) return null;
    homestay.status = status;
    homestay.auditRemark = remark;
    return this.homestayRepo.save(homestay);
  }

  /**
   * 软删除
   */
  async softDelete(id: number, merchantId?: number) {
    const where: any = { id, isDeleted: 0 };
    if (merchantId) where.merchantId = merchantId;
    const homestay = await this.homestayRepo.findOne({ where });
    if (!homestay) return null;
    homestay.isDeleted = 1;
    return this.homestayRepo.save(homestay);
  }

  /**
   * 更新民宿评分（评价后调用）
   */
  async updateRating(homestayId: number) {
    const result = await this.homestayRepo.query(
      `SELECT AVG(rating) as avg, COUNT(*) as cnt FROM lodging_homestay_review
       WHERE homestay_id = ? AND is_deleted = 0 AND status = 1`,
      [homestayId]
    );
    const { avg, cnt } = result[0] || { avg: 0, cnt: 0 };
    await this.homestayRepo.update(homestayId, {
      avgRating: Math.round((Number(avg) || 0) * 10) / 10,
      reviewCount: Number(cnt) || 0,
    });
  }

  /**
   * 校验商家对民宿的所有权
   */
  async checkOwnership(homestayId: number, merchantId: number): Promise<boolean> {
    const count = await this.homestayRepo.count({
      where: { id: homestayId, merchantId, isDeleted: 0 },
    });
    return count > 0;
  }

  /**
   * 校验商家对多个民宿的所有权（过滤出真正属于商家的ID）
   */
  async filterOwnedHomestayIds(merchantId: number, homestayIds: number[]): Promise<number[]> {
    if (!homestayIds.length) return [];
    const rows = await this.homestayRepo.find({
      where: { merchantId, isDeleted: 0 },
      select: ['id'],
    });
    const ownedIds = new Set(rows.map(r => r.id));
    return homestayIds.filter(id => ownedIds.has(id));
  }

  /**
   * 获取筛选选项（城市→区县→村寨树形数据）
   */
  async getFilterOptions() {
    const rows = await this.homestayRepo
      .createQueryBuilder('h')
      .select(['h.city', 'h.district', 'h.village'])
      .where('h.isDeleted = 0')
      .andWhere('h.status = 1')
      .distinct(true)
      .getRawMany();

    // 构建 城市→{区县→[村寨]} 的树形结构
    const tree: Record<string, Record<string, string[]>> = {};
    for (const row of rows) {
      const city = row.h_city;
      const district = row.h_district;
      const village = row.h_village;
      if (!city || !district) continue;
      if (!tree[city]) tree[city] = {};
      if (!tree[city][district]) tree[city][district] = [];
      if (village && !tree[city][district].includes(village)) {
        tree[city][district].push(village);
      }
    }
    return tree;
  }

  /**
   * 更新最低价格
   */
  async updateMinPrice(homestayId: number) {
    const result = await this.roomTypeRepo.query(
      `SELECT MIN(base_price) as min_price FROM lodging_room_type
       WHERE homestay_id = ? AND is_deleted = 0`,
      [homestayId]
    );
    const minPrice = result[0]?.min_price || null;
    await this.homestayRepo.update(homestayId, { minPrice });
  }
}
