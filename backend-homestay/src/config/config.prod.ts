import { MidwayConfig } from '@midwayjs/core';

export default {
  koa: {
    port: 3000,
  },
  typeorm: {
    dataSource: {
      default: {
        type: 'mysql',
        synchronize: false,   // 生产环境禁止自动同步
        logging: ['error'],    // 只记录错误
      },
    },
  },
} as MidwayConfig;
