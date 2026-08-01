import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Column,
  Index,
} from 'typeorm';

/**
 * 基础实体 - 所有表继承此基类
 * 提供: id, created_at, updated_at, is_deleted
 */
export abstract class BaseEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', comment: '更新时间' })
  updatedAt: Date;

  @Index()
  @Column({ name: 'is_deleted', type: 'tinyint', default: 0, comment: '软删除: 0-否 1-是' })
  isDeleted: number;
}
