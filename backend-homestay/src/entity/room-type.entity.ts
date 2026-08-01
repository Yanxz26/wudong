import { Entity, Column, Index, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';
import { RoomCalendarEntity } from './room-calendar.entity';

/**
 * 房型表
 */
@Entity('lodging_room_type')
export class RoomTypeEntity extends BaseEntity {
  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Column({ type: 'varchar', length: 100, comment: '房型名称（如：吊脚楼观景大床房）' })
  name: string;

  @Column({ name: 'max_guests', type: 'tinyint', unsigned: true, default: 2, comment: '最大入住人数' })
  maxGuests: number;

  @Column({ name: 'room_count', type: 'smallint', unsigned: true, default: 1, comment: '该房型总间数' })
  roomCount: number;

  @Column({ name: 'bed_type', type: 'varchar', length: 50, default: '', comment: '床型' })
  bedType: string;

  @Column({ name: 'area_sqm', type: 'decimal', precision: 6, scale: 2, nullable: true, comment: '面积(㎡)' })
  areaSqm: number;

  @Column({ type: 'varchar', length: 20, default: '', comment: '楼层' })
  floor: string;

  @Column({ name: 'has_window', type: 'tinyint', default: 1, comment: '是否有窗' })
  hasWindow: number;

  @Index()
  @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2, comment: '平日基础价' })
  basePrice: number;

  @Column({ name: 'weekend_price', type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '周末价格' })
  weekendPrice: number;

  @Column({ name: 'holiday_price', type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '节假日价格' })
  holidayPrice: number;

  @Column({ type: 'text', nullable: true, comment: '房型描述' })
  description: string;

  @Column({ type: 'json', nullable: true, comment: '房型图片URL列表' })
  images: string[];

  @Column({ type: 'json', nullable: true, comment: '房型设施' })
  facilities: string[];

  @Column({ name: 'sort_order', type: 'smallint', unsigned: true, default: 0, comment: '排序序号' })
  sortOrder: number;

  @OneToMany(() => RoomCalendarEntity, (calendar) => calendar.roomType)
  calendars: RoomCalendarEntity[];
}
