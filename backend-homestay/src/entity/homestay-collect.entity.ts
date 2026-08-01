import { Entity, Column, Index, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';

/**
 * 民宿收藏表
 */
@Entity('lodging_homestay_collect')
@Unique('uk_user_homestay', ['userId', 'homestayId'])
export class HomestayCollectEntity extends BaseEntity {
  @Index()
  @Column({ name: 'user_id', type: 'int', unsigned: true, comment: '用户ID' })
  userId: number;

  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;
}
