import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

/**
 * 平台管理员表（住模块本地）
 */
@Entity('lodging_admin')
export class AdminEntity extends BaseEntity {
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, comment: '用户名' })
  username: string;

  @Column({ type: 'varchar', length: 256, comment: '密码（bcrypt加密）', select: false })
  password: string;

  @Column({ type: 'varchar', length: 32, default: 'admin', comment: '角色: admin-超级管理员, auditor-审核员' })
  role: string;

  @Column({ name: 'real_name', type: 'varchar', length: 32, default: '', comment: '姓名' })
  realName: string;

  @Column({ type: 'varchar', length: 20, default: '', comment: '手机号' })
  phone: string;

  @Column({ type: 'tinyint', default: 1, comment: '状态: 0-禁用 1-启用' })
  status: number;
}
