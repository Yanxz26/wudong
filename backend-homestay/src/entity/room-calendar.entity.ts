import { Entity, Column, Index, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';
import { RoomTypeEntity } from './room-type.entity';

/**
 * 房态日历表 — 核心表
 * 每日每房型一条记录，管理价格和库存
 */
@Entity('lodging_room_calendar')
@Unique('uk_room_date', ['roomTypeId', 'date'])
export class RoomCalendarEntity extends BaseEntity {
  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID（冗余，加速查询）' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Index()
  @Column({ name: 'room_type_id', type: 'int', unsigned: true, comment: '房型ID' })
  roomTypeId: number;

  @ManyToOne(() => RoomTypeEntity)
  @JoinColumn({ name: 'room_type_id' })
  roomType: RoomTypeEntity;

  @Index()
  @Column({ type: 'date', comment: '日期' })
  date: string;

  @Column({ name: 'available_count', type: 'smallint', unsigned: true, default: 0, comment: '当日可售房间数' })
  availableCount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '当日实际价格' })
  price: number;

  @Column({ type: 'tinyint', default: 1, comment: '状态: 0-关闭 1-可售 2-售罄' })
  status: number;
}
