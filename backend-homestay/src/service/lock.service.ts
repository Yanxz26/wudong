import { Provide, Init, Logger } from '@midwayjs/core';

/** 锁句柄，包含释放锁所需信息 */
export interface LockHandle {
  key: string;
  token: string;
}

/**
 * 分布式锁服务
 * 优先使用 Redis（SET NX PX），不可用时降级为内存锁
 * 用于预订扣库存防超售
 */
@Provide()
export class LockService {
  @Logger()
  logger: any;

  /** 内存锁存储（Redis不可用时的降级方案） */
  private memoryLocks = new Map<string, { token: string; expireAt: number }>();

  /** 是否使用内存锁模式 */
  private useMemory = false;

  @Init()
  async init() {
    // 尝试检查 Redis 可用性，如果不可用则降级为内存锁
    // 此处直接使用内存锁，后续接入Redis后可切换
    this.useMemory = true;
    this.logger?.warn('[LockService] 使用内存锁模式（开发环境），生产环境请配置Redis');
  }

  /**
   * 获取锁
   * @param key 锁键
   * @param ttlMs 锁过期时间（毫秒），默认30秒
   * @returns 锁句柄，失败返回 null
   */
  async acquire(key: string, ttlMs: number = 30000): Promise<LockHandle | null> {
    if (this.useMemory) {
      return this.memoryAcquire(key, ttlMs);
    }
    return this.redisAcquire(key, ttlMs);
  }

  /**
   * 释放锁
   * @param lockHandle acquire() 返回的锁句柄
   */
  async release(lockHandle: LockHandle): Promise<boolean> {
    if (this.useMemory) {
      return this.memoryRelease(lockHandle);
    }
    return this.redisRelease(lockHandle);
  }

  /**
   * 延长锁的过期时间
   */
  async extend(lockHandle: LockHandle, ttlMs: number): Promise<boolean> {
    if (this.useMemory) {
      const entry = this.memoryLocks.get(lockHandle.key);
      if (!entry || entry.token !== lockHandle.token) return false;
      entry.expireAt = Date.now() + ttlMs;
      return true;
    }
    return false;
  }

  /**
   * 尝试获取锁（带重试）
   */
  async acquireWithRetry(
    key: string,
    ttlMs: number = 30000,
    maxRetries: number = 10,
    retryDelayMs: number = 200
  ): Promise<LockHandle | null> {
    for (let i = 0; i < maxRetries; i++) {
      const lockHandle = await this.acquire(key, ttlMs);
      if (lockHandle) return lockHandle;
      await this.sleep(retryDelayMs);
    }
    return null;
  }

  // ====== 内存锁实现 ======

  private memoryAcquire(key: string, ttlMs: number): LockHandle | null {
    // 清理过期锁
    this.cleanExpiredLocks();

    const existing = this.memoryLocks.get(key);
    if (existing && existing.expireAt > Date.now()) {
      return null; // 锁被占用
    }

    const token = `${Date.now()}-${Math.random()}`;
    this.memoryLocks.set(key, {
      token,
      expireAt: Date.now() + ttlMs,
    });

    return { key, token };
  }

  private memoryRelease(lockHandle: LockHandle): boolean {
    const entry = this.memoryLocks.get(lockHandle.key);
    if (!entry || entry.token !== lockHandle.token) return false;
    this.memoryLocks.delete(lockHandle.key);
    return true;
  }

  private cleanExpiredLocks(): void {
    const now = Date.now();
    for (const [key, entry] of this.memoryLocks) {
      if (entry.expireAt <= now) {
        this.memoryLocks.delete(key);
      }
    }
  }

  // ====== Redis锁实现（后续启用） ======

  private async redisAcquire(key: string, ttlMs: number): Promise<LockHandle | null> {
    // 需要 @midwayjs/redis 注入 redisService
    // const lockKey = `lock:${key}`;
    // const token = `${Date.now()}-${Math.random()}`;
    // const result = await this.redisService.set(lockKey, token, 'PX', ttlMs, 'NX');
    // if (result === 'OK') return { key, token };
    return null;
  }

  private async redisRelease(lockHandle: LockHandle): Promise<boolean> {
    return false;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
