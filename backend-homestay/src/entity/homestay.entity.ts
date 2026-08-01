import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { RoomTypeEntity } from './room-type.entity';
import { HomestayImageEntity } from './homestay-image.entity';
import { HomestayFacilityEntity } from './homestay-facility.entity';

/**
 * 民宿主表
 */
@Entity('lodging_homestay')
export class HomestayEntity extends BaseEntity {
  @Index()
  @Column({ name: 'merchant_id', type: 'int', unsigned: true, comment: '商家用户ID' })
  merchantId: number;

  @Column({ type: 'varchar', length: 100, comment: '民宿名称' })
  name: string;

  @Column({ type: 'varchar', length: 50, default: '', comment: '省' })
  province: string;

  @Index()
  @Column({ type: 'varchar', length: 50, default: '', comment: '市/州' })
  city: string;

  @Index()
  @Column({ type: 'varchar', length: 50, default: '', comment: '区/县' })
  district: string;

  @Column({ type: 'varchar', length: 100, default: '', comment: '苗寨/村名' })
  village: string;

  @Column({ type: 'varchar', length: 255, default: '', comment: '详细地址' })
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true, comment: '经度' })
  longitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true, comment: '纬度' })
  latitude: number;

  @Column({ type: 'text', nullable: true, comment: '民宿描述' })
  description: string;

  @Index()
  @Column({ type: 'tinyint', default: 0, comment: '状态: 0-待审核 1-已上架 2-已驳回 3-已下架' })
  status: number;

  @Column({ name: 'audit_remark', type: 'varchar', length: 255, default: '', comment: '审核备注' })
  auditRemark: string;

  @Index()
  @Column({ name: 'min_price', type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '最低价格' })
  minPrice: number;

  @Column({ name: 'cover_image', type: 'varchar', length: 500, default: '', comment: '封面图' })
  coverImage: string;

  @Index()
  @Column({ name: 'avg_rating', type: 'decimal', precision: 2, scale: 1, default: 0.0, comment: '平均评分' })
  avgRating: number;

  @Column({ name: 'review_count', type: 'int', unsigned: true, default: 0, comment: '评价数量' })
  reviewCount: number;

  // 关联关系
  @OneToMany(() => RoomTypeEntity, (roomType) => roomType.homestay)
  roomTypes: RoomTypeEntity[];

  @OneToMany(() => HomestayImageEntity, (image) => image.homestay)
  images: HomestayImageEntity[];

  @OneToMany(() => HomestayFacilityEntity, (facility) => facility.homestay)
  facilities: HomestayFacilityEntity[];
}
