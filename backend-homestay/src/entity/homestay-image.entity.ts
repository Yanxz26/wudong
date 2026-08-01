import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';

/**
 * 民宿图片表
 */
@Entity('lodging_homestay_image')
export class HomestayImageEntity extends BaseEntity {
  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Column({ type: 'varchar', length: 500, comment: '图片URL' })
  url: string;

  @Column({ name: 'sort_order', type: 'smallint', unsigned: true, default: 0, comment: '排序序号' })
  sortOrder: number;

  @Index()
  @Column({ type: 'tinyint', default: 1, comment: '图片类型: 1-外观 2-内部 3-周边环境' })
  type: number;
}
