import { MidwayConfig } from '@midwayjs/core';

export default {
  // 应用信息
  app: {
    name: '乌东文旅-住模块',
    version: '1.0.0',
  },

  // Koa 配置
  koa: {
    port: 3000,
    globalPrefix: '',
    keys: ['wudong-lodging-session-key'],
  },

  // JWT 鉴权配置
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret-do-not-use-in-production',
    expiresIn: '7d',
    refreshExpiresIn: '30d',
  },

  // 文件上传配置
  upload: {
    maxSize: '10mb',
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },

  // Swagger 文档配置
  swagger: {
    title: '乌东文旅住模块 API',
    description: '民宿预订模块接口文档',
    version: '1.0.0',
    termsOfService: '',
    contact: { name: 'Group3', email: '' },
    license: { name: 'MIT' },
    servers: [{ url: 'http://localhost:3000', description: '本地开发' }],
  },

  // 数据库配置
  typeorm: {
    dataSource: {
      default: {
        type: 'mysql',
        host: process.env.MYSQL_HOST || '127.0.0.1',
        port: parseInt(process.env.MYSQL_PORT || '3306'),
        username: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'wudong_lodging',
        charset: 'utf8mb4',
        timezone: '+08:00',
        synchronize: process.env.NODE_ENV !== 'production',
        logging: process.env.NODE_ENV !== 'production',
        entities: ['**/entity/*.entity{.ts,.js}'],
        extra: {
          connectionLimit: 20,
        },
      },
    },
  },

  // Redis 配置
  redis: {
    client: {
      port: parseInt(process.env.REDIS_PORT || '6379'),
      host: process.env.REDIS_HOST || '127.0.0.1',
      password: process.env.REDIS_PASSWORD || '',
      db: parseInt(process.env.REDIS_DB || '0'),
      keyPrefix: 'lodging:',
      retryStrategy(times: number) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
    },
  },

  // 平台公共服务地址配置
  commonService: {
    user: {
      baseURL: process.env.USER_SERVICE_URL || 'http://127.0.0.1:3001/api/user',
      timeout: 5000,
    },
    order: {
      baseURL: process.env.ORDER_SERVICE_URL || 'http://127.0.0.1:3001/api/order',
      timeout: 10000,
    },
    oss: {
      baseURL: process.env.OSS_SERVICE_URL || 'http://127.0.0.1:3001/api/oss',
      timeout: 15000,
    },
    payment: {
      baseURL: process.env.PAYMENT_SERVICE_URL || 'http://127.0.0.1:3001/api/payment',
      timeout: 10000,
    },
    message: {
      baseURL: process.env.MESSAGE_SERVICE_URL || 'http://127.0.0.1:3001/api/message',
      timeout: 5000,
    },
    search: {
      baseURL: process.env.SEARCH_SERVICE_URL || 'http://127.0.0.1:3001/api/search',
      timeout: 5000,
    },
  },
  // 内部服务间调用 API Key
  internalApiKey: process.env.INTERNAL_API_KEY || 'dev-internal-key-do-not-use-in-production',
} as MidwayConfig;
