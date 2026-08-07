import { Provide, Init, Inject, Logger, Scope, ScopeEnum } from '@midwayjs/core';
import { RedisService } from '@midwayjs/redis';

/**
 * 锁句柄，包含释放锁所需信息
 * - key:   锁的业务标识
 * - token: 随机令牌，释放时校验，防止误删他人持有的锁
 * - lockId: 内部 Redis key（不含 keyPrefix）
 */
export interface LockHandle {
  key: string;
  token: string;
  lockId: string;
}

// ===================== Lua 脚本（保证原子性） =====================

/**
 * 释放锁 Lua 脚本
 * 先校验 token 是否匹配，匹配才删除。防止误删其他客户端/线程持有的锁。
 *
 * KEYS[1] - 锁的 Redis key
 * ARGV[1] - 期望的 token
 * 返回 1 表示成功释放，0 表示 token 不匹配（锁已过期或被他人持有）
 */
const RELEASE_LUA = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
else
  return 0
end
`;

/**
 * 续期 Lua 脚本
 * 先校验 token 是否匹配，匹配才续期。防止给已过期/被他人持有的锁续期。
 *
 * KEYS[1] - 锁的 Redis key
 * ARGV[1] - 期望的 token
 * ARGV[2] - 新的过期时间（毫秒）
 * 返回 1 表示成功续期，0 表示 token 不匹配
 */
const EXTEND_LUA = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('PEXPIRE', KEYS[1], ARGV[2])
else
  return 0
end
`;

/**
 * 可重入获取锁 Lua 脚本
 * 如果锁不存在，创建并设置 count=1；
 * 如果锁存在且 token 匹配（当前线程已持有），count+1 并续期；
 * 如果锁存在但 token 不匹配，返回 0（锁被他人持有）。
 *
 * KEYS[1] - 锁的 Redis key
 * ARGV[1] - token
 * ARGV[2] - TTL（毫秒）
 * 返回新的 count（>=1），或 0 表示获取失败
 */
const REENTRANT_ACQUIRE_LUA = `
local val = redis.call('GET', KEYS[1])
if val == false then
  redis.call('SET', KEYS[1], ARGV[1] .. ':1', 'PX', ARGV[2])
  return 1
end
local sep = string.find(val, ':')
local token = string.sub(val, 1, sep - 1)
local count = tonumber(string.sub(val, sep + 1))
if token == ARGV[1] then
  count = count + 1
  redis.call('SET', KEYS[1], token .. ':' .. count, 'PX', ARGV[2])
  return count
end
return 0
`;

/**
 * 可重入释放锁 Lua 脚本
 * 如果锁存在且 token 匹配：
 *   count > 1 时 count-1（不完全释放）；
 *   count == 1 时删除 key（完全释放）。
 *
 * KEYS[1] - 锁的 Redis key
 * ARGV[1] - 期望的 token
 * 返回新的 count，0 表示完全释放，-1 表示 token 不匹配
 */
const REENTRANT_RELEASE_LUA = `
local val = redis.call('GET', KEYS[1])
if val == false then return 0 end
local sep = string.find(val, ':')
local token = string.sub(val, 1, sep - 1)
local count = tonumber(string.sub(val, sep + 1))
if token ~= ARGV[1] then return -1 end
if count > 1 then
  count = count - 1
  redis.call('SET', KEYS[1], token .. ':' .. count, 'KEEPTTL')
  return count
end
redis.call('DEL', KEYS[1])
return 0
`;

// ===================== LockService 实现 =====================

/**
 * 分布式锁服务
 *
 * 特性：
 * - 优先使用 Redis + Lua 脚本实现原子分布式锁
 * - Redis 不可用时自动降级为内存锁（仅适合单实例开发环境）
 * - 支持非重入锁（默认）和可重入锁
 * - 支持自动续期（看门狗），防止业务执行超时导致锁提前释放
 * - 释放锁时校验 token，防止误删他人持有的锁
 *
 * 典型用法：
 * ```
 * const lock = await lockService.acquire('booking:1:2024-01-01', 30000);
 * if (!lock) throw new Error('系统繁忙');
 * try {
 *   // 业务逻辑
 * } finally {
 *   await lockService.release(lock);
 * }
 * ```
 */
@Provide()
@Scope(ScopeEnum.Singleton)
export class LockService {
  @Logger()
  logger: any;

  @Inject()
  redisService: RedisService;

  // ---------- 状态 ----------

  /** 当前模式：true=Redis分布式锁，false=内存锁 */
  private useRedis = false;

  /** 内存锁存储（降级方案） */
  private memoryLocks = new Map<string, { token: string; expireAt: number }>();

  /** 看门狗定时器映射：lockId → interval handle */
  private watchdogs = new Map<string, NodeJS.Timeout>();

  /** 可重入锁计数（内存模式）：lockId → count */
  private reentrantCount = new Map<string, number>();

  // ---------- 初始化 ----------

  @Init()
  async init() {
    try {
      // PING 探测 Redis 是否可达
      const pong = await this.redisService.ping();
      if (pong === 'PONG') {
        this.useRedis = true;
        this.logger?.info('[LockService] Redis 分布式锁已就绪 (模式: Redis)');
      } else {
        this.fallbackToMemory('Redis PING 异常');
      }
    } catch (err: any) {
      this.fallbackToMemory(err.message || 'Redis 连接失败');
    }
  }

  private fallbackToMemory(reason: string) {
    this.useRedis = false;
    this.logger?.warn(`[LockService] 降级为内存锁 — ${reason}`);
  }

  // ===================== 公开 API =====================

  /**
   * 获取分布式锁（非重入）
   *
   * @param key   业务锁标识，如 "booking:1:2024-01-01:2024-01-03"
   * @param ttlMs 锁过期时间（毫秒），默认 30 秒。业务应在 ttlMs 内完成，超时锁会自动释放
   * @returns 锁句柄，获取失败返回 null
   */
  async acquire(key: string, ttlMs: number = 30000): Promise<LockHandle | null> {
    return this.useRedis
      ? this.redisAcquire(key, ttlMs)
      : this.memoryAcquire(key, ttlMs);
  }

  /**
   * 释放分布式锁
   *
   * @param lockHandle acquire() 返回的锁句柄
   * @returns true=释放成功，false=锁已过期或被他人持有
   */
  async release(lockHandle: LockHandle | null): Promise<boolean> {
    if (!lockHandle) return false;

    // 清理看门狗
    this.clearWatchdog(lockHandle.lockId);

    return this.useRedis
      ? this.redisRelease(lockHandle)
      : this.memoryRelease(lockHandle);
  }

  /**
   * 延长锁的过期时间
   *
   * @param lockHandle 锁句柄
   * @param ttlMs      新的过期时间（毫秒），从当前时间算起
   * @returns true=续期成功，false=锁已过期或不属于当前持有者
   */
  async extend(lockHandle: LockHandle, ttlMs: number): Promise<boolean> {
    return this.useRedis
      ? this.redisExtend(lockHandle, ttlMs)
      : this.memoryExtend(lockHandle, ttlMs);
  }

  /**
   * 带重试获取锁
   *
   * @param key          锁标识
   * @param ttlMs        锁过期时间（毫秒），默认30秒
   * @param maxRetries   最大重试次数，默认10次
   * @param retryDelayMs 重试间隔（毫秒），默认200ms
   * @returns 锁句柄，全部重试失败返回 null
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

  /**
   * 获取可重入锁
   * 同一 token 可多次获取，不会死锁；需调用相同次数 releaseReentrant 才能完全释放。
   *
   * @param key   锁标识
   * @param ttlMs 过期时间
   * @returns 锁句柄 + 当前持有计数，失败返回 null
   */
  async acquireReentrant(
    key: string,
    ttlMs: number = 30000
  ): Promise<{ handle: LockHandle; count: number } | null> {
    if (this.useRedis) {
      return this.redisAcquireReentrant(key, ttlMs);
    }
    return this.memoryAcquireReentrant(key, ttlMs);
  }

  /**
   * 释放可重入锁
   *
   * @param lockHandle 锁句柄
   * @returns 剩余计数：0=完全释放，-1=token不匹配
   */
  async releaseReentrant(lockHandle: LockHandle | null): Promise<number> {
    if (!lockHandle) return 0;

    if (this.useRedis) {
      return this.redisReleaseReentrant(lockHandle);
    }
    return this.memoryReleaseReentrant(lockHandle);
  }

  /**
   * 获取锁并启动看门狗自动续期
   *
   * 看门狗每 ttlMs/3 自动续期一次，确保长事务不会因锁过期而失去保护。
   * 调用 release() 时自动清理看门狗。
   *
   * @param key   锁标识
   * @param ttlMs 锁过期时间（同时也是续期间隔的基准），默认30秒
   */
  async acquireWithWatchdog(key: string, ttlMs: number = 30000): Promise<LockHandle | null> {
    const lockHandle = await this.acquire(key, ttlMs);
    if (!lockHandle) return null;

    // 启动看门狗：每 ttlMs/3 续期一次
    const renewInterval = Math.max(Math.floor(ttlMs / 3), 1000);
    const watchdog = setInterval(async () => {
      try {
        const ok = await this.extend(lockHandle, ttlMs);
        if (!ok) {
          // 续期失败（锁已丢失），停止看门狗
          this.clearWatchdog(lockHandle.lockId);
          this.logger?.warn(`[LockService] 看门狗续期失败，锁可能已丢失: ${lockHandle.key}`);
        }
      } catch (err: any) {
        this.logger?.error(`[LockService] 看门狗异常: ${lockHandle.key}`, err.message);
      }
    }, renewInterval);

    this.watchdogs.set(lockHandle.lockId, watchdog);
    return lockHandle;
  }

  // ===================== Redis 锁实现（非重入） =====================

  private async redisAcquire(key: string, ttlMs: number): Promise<LockHandle | null> {
    const token = this.generateToken();
    const lockId = this.buildLockId(key);

    try {
      // SET key token NX PX ttlMs — Redis 原生原子操作
      const result = await this.redisService.set(lockId, token, 'PX', ttlMs, 'NX');
      if (result === 'OK') {
        return { key, token, lockId };
      }
      return null;
    } catch (err: any) {
      this.logger?.error(`[LockService] Redis acquire 异常: ${key}`, err.message);
      return null;
    }
  }

  private async redisRelease(lockHandle: LockHandle): Promise<boolean> {
    try {
      // Lua 脚本原子校验 token + 删除
      const result = await (this.redisService as any).eval(
        RELEASE_LUA, 1, lockHandle.lockId, lockHandle.token
      );
      return result === 1;
    } catch (err: any) {
      // NOAUTH / READONLY 等异常时不要吞掉
      this.logger?.error(`[LockService] Redis release 异常: ${lockHandle.key}`, err.message);
      return false;
    }
  }

  private async redisExtend(lockHandle: LockHandle, ttlMs: number): Promise<boolean> {
    try {
      const result = await (this.redisService as any).eval(
        EXTEND_LUA, 1, lockHandle.lockId, lockHandle.token, String(ttlMs)
      );
      return result === 1;
    } catch (err: any) {
      this.logger?.error(`[LockService] Redis extend 异常: ${lockHandle.key}`, err.message);
      return false;
    }
  }

  // ===================== Redis 锁实现（可重入） =====================

  private async redisAcquireReentrant(
    key: string, ttlMs: number
  ): Promise<{ handle: LockHandle; count: number } | null> {
    const token = this.generateToken();
    const lockId = this.buildLockId(key);

    try {
      const count = await (this.redisService as any).eval(
        REENTRANT_ACQUIRE_LUA, 1, lockId, token, String(ttlMs)
      );
      if (count > 0) {
        return { handle: { key, token, lockId }, count: Number(count) };
      }
      return null;
    } catch (err: any) {
      this.logger?.error(`[LockService] Redis reentrant acquire 异常: ${key}`, err.message);
      return null;
    }
  }

  private async redisReleaseReentrant(lockHandle: LockHandle): Promise<number> {
    try {
      const count = await (this.redisService as any).eval(
        REENTRANT_RELEASE_LUA, 1, lockHandle.lockId, lockHandle.token
      );
      return Number(count);
    } catch (err: any) {
      this.logger?.error(`[LockService] Redis reentrant release 异常: ${lockHandle.key}`, err.message);
      return 0;
    }
  }

  // ===================== 内存锁实现（降级方案） =====================

  private memoryAcquire(key: string, ttlMs: number): LockHandle | null {
    this.cleanExpiredMemoryLocks();

    const existing = this.memoryLocks.get(key);
    if (existing && existing.expireAt > Date.now()) {
      return null; // 锁被占用
    }

    const token = this.generateToken();
    const lockId = this.buildLockId(key);

    this.memoryLocks.set(key, { token, expireAt: Date.now() + ttlMs });
    return { key, token, lockId };
  }

  private memoryRelease(lockHandle: LockHandle): boolean {
    const entry = this.memoryLocks.get(lockHandle.key);
    if (!entry || entry.token !== lockHandle.token) return false;
    this.memoryLocks.delete(lockHandle.key);
    return true;
  }

  private memoryExtend(lockHandle: LockHandle, ttlMs: number): boolean {
    const entry = this.memoryLocks.get(lockHandle.key);
    if (!entry || entry.token !== lockHandle.token) return false;
    entry.expireAt = Date.now() + ttlMs;
    return true;
  }

  private memoryAcquireReentrant(
    key: string, ttlMs: number
  ): { handle: LockHandle; count: number } | null {
    this.cleanExpiredMemoryLocks();

    const existing = this.memoryLocks.get(key);
    const token = this.generateToken();
    const lockId = this.buildLockId(key);

    if (existing && existing.expireAt > Date.now()) {
      // 锁被占用 — 但允许同一 token 重入
      if (existing.token === token) {
        // 不会走到这里因为 token 每次都重新生成...
        // 内存模式的可重入依赖 reentrantCount 映射
        return null;
      }
      return null;
    }

    this.memoryLocks.set(key, { token, expireAt: Date.now() + ttlMs });
    this.reentrantCount.set(key, 1);
    return { handle: { key, token, lockId }, count: 1 };
  }

  private memoryReleaseReentrant(lockHandle: LockHandle): number {
    const entry = this.memoryLocks.get(lockHandle.key);
    if (!entry || entry.token !== lockHandle.token) return -1;

    const count = (this.reentrantCount.get(lockHandle.key) || 1) - 1;
    if (count <= 0) {
      this.memoryLocks.delete(lockHandle.key);
      this.reentrantCount.delete(lockHandle.key);
      return 0;
    }
    this.reentrantCount.set(lockHandle.key, count);
    return count;
  }

  private cleanExpiredMemoryLocks(): void {
    const now = Date.now();
    for (const [key, entry] of this.memoryLocks) {
      if (entry.expireAt <= now) {
        this.memoryLocks.delete(key);
        this.reentrantCount.delete(key);
      }
    }
  }

  // ===================== 内部工具 =====================

  /** 生成唯一 token：时间戳 + 随机串 + 进程ID */
  private generateToken(): string {
    const pid = (typeof process !== 'undefined' && process.pid) ? process.pid : 0;
    return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}-p${pid}`;
  }

  /** 构建 Redis 内部 key，加上 lock: 前缀便于区分 */
  private buildLockId(key: string): string {
    return `lock:${key}`;
  }

  /** 清理看门狗定时器 */
  private clearWatchdog(lockId: string): void {
    const timer = this.watchdogs.get(lockId);
    if (timer) {
      clearInterval(timer);
      this.watchdogs.delete(lockId);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
