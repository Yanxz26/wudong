import { Provide } from '@midwayjs/core';

@Provide()
export class PayClient {
  /** 支付服务（调用平台统一支付） */
  async createPayment() { return { payUrl: '' }; }
}
