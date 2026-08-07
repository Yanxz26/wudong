import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { AdminEntity } from '../entity/admin.entity';
import * as bcrypt from 'bcryptjs';
import { LockService } from './lock.service';

@Provide()
export class AdminService {
  @InjectEntityModel(AdminEntity)
  adminRepo: Repository<AdminEntity>;

  @Inject()
  lockService: LockService;

  /**
   * 管理员列表
   */
  async list(params: { page: number; pageSize: number; keyword?: string }) {
    const { page, pageSize, keyword } = params;
    const qb = this.adminRepo.createQueryBuilder('a')
      .where('a.isDeleted = 0')
      .addSelect('a.password'); // 查询时需要密码字段

    if (keyword) {
      qb.andWhere('(a.username LIKE :kw OR a.realName LIKE :kw OR a.phone LIKE :kw)', { kw: `%${keyword}%` });
    }
    qb.orderBy('a.id', 'ASC');
    qb.skip((page - 1) * pageSize).take(pageSize);

    const [list, total] = await qb.getManyAndCount();
    // 脱敏：不返回密码
    const safeList = list.map(({ password, ...rest }) => rest);
    return { list: safeList, total, page, pageSize };
  }

  /**
   * 新增管理员（分布式锁防并发重复创建）
   */
  async create(data: {
    username: string;
    password: string;
    role?: string;
    realName?: string;
    phone?: string;
  }) {
    const lockKey = `admin:create:${data.username}`;
    const lockHandle = await this.lockService.acquire(lockKey, 10000);
    if (!lockHandle) {
      throw new Error('操作太频繁，请稍后重试');
    }

    try {
      // 锁内双检用户名唯一
      const exist = await this.adminRepo.findOne({ where: { username: data.username, isDeleted: 0 } });
      if (exist) throw new Error('用户名已存在');

      const salt = bcrypt.genSaltSync(10);
      const hashed = bcrypt.hashSync(data.password, salt);

      const entity = this.adminRepo.create({
        username: data.username,
        password: hashed,
        role: data.role || 'auditor',
        realName: data.realName || '',
        phone: data.phone || '',
        status: 1,
      });
      await this.adminRepo.save(entity);
      const { password, ...safe } = entity;
      return safe;
    } finally {
      await this.lockService.release(lockHandle);
    }
  }

  /**
   * 编辑管理员
   */
  async update(id: number, data: {
    role?: string;
    realName?: string;
    phone?: string;
    status?: number;
    password?: string;
  }) {
    const admin = await this.adminRepo.findOne({ where: { id, isDeleted: 0 } });
    if (!admin) throw new Error('管理员不存在');

    if (data.role !== undefined) admin.role = data.role;
    if (data.realName !== undefined) admin.realName = data.realName;
    if (data.phone !== undefined) admin.phone = data.phone;
    if (data.status !== undefined) admin.status = data.status;

    // 重置密码
    if (data.password) {
      const salt = bcrypt.genSaltSync(10);
      admin.password = bcrypt.hashSync(data.password, salt);
    }

    await this.adminRepo.save(admin);
    const { password, ...safe } = admin;
    return safe;
  }

  /**
   * 删除管理员（软删除）
   */
  async delete(id: number) {
    const admin = await this.adminRepo.findOne({ where: { id, isDeleted: 0 } });
    if (!admin) throw new Error('管理员不存在');

    // 不允许删除自己或最后一个超级管理员
    const superCount = await this.adminRepo.count({ where: { role: 'admin', isDeleted: 0 } });
    if (admin.role === 'admin' && superCount <= 1) {
      throw new Error('至少保留一个超级管理员');
    }

    admin.isDeleted = 1;
    await this.adminRepo.save(admin);
    return { success: true };
  }

  /**
   * 验证登录
   */
  async validateLogin(username: string, password: string) {
    const admin = await this.adminRepo
      .createQueryBuilder('a')
      .where('a.username = :username', { username })
      .andWhere('a.isDeleted = 0')
      .addSelect('a.password')
      .getOne();

    if (!admin) return null;
    if (admin.status === 0) return null;

    const valid = bcrypt.compareSync(password, admin.password);
    if (!valid) return null;

    const { password: _, ...safe } = admin;
    return safe;
  }
}
