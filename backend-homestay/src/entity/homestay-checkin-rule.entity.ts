import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';

/**
 * 入住规则表
 */
@Entity('lodging_homestay_checkin_rule')
@Unique('uk_homestay', ['homestayId'])
export class HomestayCheckinRuleEntity extends BaseEntity {
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Column({ name: 'check_in_time', type: 'varchar', length: 10, default: '14:00', comment: '入住时间' })
  checkInTime: string;

  @Column({ name: 'check_out_time', type: 'varchar', length: 10, default: '12:00', comment: '退房时间' })
  checkOutTime: string;

  @Column({ name: 'require_id_card', type: 'tinyint', default: 1, comment: '是否需要身份证' })
  requireIdCard: number;

  @Column({ name: 'accept_pets', type: 'tinyint', default: 0, comment: '是否允许宠物' })
  acceptPets: number;

  @Column({ name: 'smoking_policy', type: 'tinyint', default: 1, comment: '吸烟政策: 0-禁烟 1-允许 2-指定区域' })
  smokingPolicy: number;

  @Column({ name: 'quiet_hours_start', type: 'varchar', length: 10, default: '22:00', comment: '安静时段开始' })
  quietHoursStart: string;

  @Column({ name: 'quiet_hours_end', type: 'varchar', length: 10, default: '07:00', comment: '安静时段结束' })
  quietHoursEnd: string;

  @Column({ name: 'extra_bed_policy', type: 'text', nullable: true, comment: '加床政策' })
  extraBedPolicy: string;

  @Column({ name: 'children_policy', type: 'text', nullable: true, comment: '儿童政策' })
  childrenPolicy: string;

  @Column({ name: 'cancellation_policy', type: 'text', nullable: true, comment: '取消政策' })
  cancellationPolicy: string;

  @Column({ name: 'other_rules', type: 'text', nullable: true, comment: '其他规则' })
  otherRules: string;
}
