import { Configuration, App, Inject, Logger } from '@midwayjs/core';
import { Application } from '@midwayjs/koa';
import * as koa from '@midwayjs/koa';
import * as jwt from '@midwayjs/jwt';
import * as typeorm from '@midwayjs/typeorm';
import * as validate from '@midwayjs/validate';
import * as swagger from '@midwayjs/swagger';
import * as info from '@midwayjs/info';
import * as redis from '@midwayjs/redis';
import { join } from 'path';
import { HttpExceptionFilter } from './filter/http-exception.filter';

@Configuration({
  imports: [
    koa,
    jwt,
    typeorm,
    validate,
    swagger,
    info,
    redis,
  ],
  importConfigs: [
    join(__dirname, './config'),
  ],
})
export class MainConfiguration {
  @App()
  app!: Application;

  @Logger()
  logger: any;

  async onReady() {
    this.logger?.info('✅ 乌东文旅住模块启动成功');

    // 全局异常过滤器
    if (this.app && typeof this.app.useFilter === 'function') {
      this.app.useFilter(HttpExceptionFilter);
    }
  }
}
