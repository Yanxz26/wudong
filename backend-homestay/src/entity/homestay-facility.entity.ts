import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';

/**
 * 民宿设施表
 */
@Entity('lodging_homestay_facility')
export class HomestayFacilityEntity extends BaseEntity {
  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Column({ type: 'varchar', length: 50, comment: '设施名称' })
  name: string;

  @Column({ type: 'varchar', length: 100, default: '', comment: '设施图标' })
  icon: string;

  @Index()
  @Column({ type: 'varchar', length: 50, default: '', comment: '设施分类（通用/餐饮/交通/特色）' })
  category: string;
}
