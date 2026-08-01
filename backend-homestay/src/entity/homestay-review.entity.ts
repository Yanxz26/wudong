import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { HomestayEntity } from './homestay.entity';

/**
 * 民宿评价表
 */
@Entity('lodging_homestay_review')
export class HomestayReviewEntity extends BaseEntity {
  @Index()
  @Column({ name: 'user_id', type: 'int', unsigned: true, comment: '用户ID' })
  userId: number;

  @Index()
  @Column({ name: 'homestay_id', type: 'int', unsigned: true, comment: '民宿ID' })
  homestayId: number;

  @ManyToOne(() => HomestayEntity)
  @JoinColumn({ name: 'homestay_id' })
  homestay: HomestayEntity;

  @Index()
  @Column({ name: 'order_id', type: 'int', unsigned: true, comment: '订单ID（完成入住后才可评价）' })
  orderId: number;

  @Index()
  @Column({ type: 'decimal', precision: 2, scale: 1, comment: '评分 1.0-5.0' })
  rating: number;

  @Column({ type: 'text', nullable: true, comment: '评价内容' })
  content: string;

  @Column({ type: 'json', nullable: true, comment: '评价图片URL列表' })
  images: string[];

  @Column({ name: 'merchant_reply', type: 'text', nullable: true, comment: '商家回复内容' })
  merchantReply: string;

  @Column({ name: 'merchant_reply_time', type: 'datetime', nullable: true, comment: '商家回复时间' })
  merchantReplyTime: Date;

  @Index()
  @Column({ type: 'tinyint', default: 1, comment: '状态: 0-已隐藏 1-正常' })
  status: number;
}
