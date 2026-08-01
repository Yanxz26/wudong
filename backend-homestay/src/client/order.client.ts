import { Provide, Config, Init, Logger } from '@midwayjs/core';

/**
 * 公共订单服务调用Client
 * 优先调用平台统一订单服务，不可用时本地生成订单（开发降级）
 */
@Provide()
export class OrderClient {
  @Config('commonService')
  commonService: {
    order: { baseURL: string; timeout: number };
  };

  @Config('internalApiKey')
  internalApiKey: string;

  @Logger()
  logger: any;

  /** 本地订单存储（开发降级用） */
  private localOrders: Map<number, any> = new Map();
  private localOrderIdSeq = 1000;

  /** 是否使用本地模式 */
  private useLocal = false;

  @Init()
  async init() {
    this.useLocal = true;
    this.logger?.warn('[OrderClient] 使用本地订单模式（开发环境），生产环境请配置订单服务');
  }

  private get baseURL(): string {
    return this.commonService?.order?.baseURL || 'http://127.0.0.1:3001/api/order';
  }

  private get apiKey(): string {
    return this.internalApiKey || 'wudong-internal-key-2024';
  }

  /**
   * 创建订单
   */
  async createOrder(params: {
    userId: number;
    bizType: string;
    bizId: number;
    bizName: string;
    bizDetail: any;
    totalAmount: number;
  }) {
    if (this.useLocal) {
      const orderId = ++this.localOrderIdSeq;
      const orderSn = `LDG${Date.now()}${String(orderId).padStart(4, '0')}`;
      const order = {
        orderId,
        orderSn,
        userId: params.userId,
        bizType: params.bizType,
        bizId: params.bizId,
        bizName: params.bizName,
        bizDetail: params.bizDetail,
        totalAmount: params.totalAmount,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      this.localOrders.set(orderId, order);
      this.logger?.info(`[OrderClient] 本地创建订单: ${orderSn}`);
      return order;
    }

    // 调用远程服务（生产环境）
    try {
      const axios = await import('axios');
      const { data } = await axios.default.post(`${this.baseURL}/create`, params, {
        headers: { 'x-internal-key': this.apiKey },
      });
      if (data.code !== 200) throw new Error(data.message || '创建订单失败');
      return data.data;
    } catch (err: any) {
      throw new Error(`创建订单失败: ${err.message}`);
    }
  }

  /**
   * 取消订单
   */
  async cancelOrder(orderId: number, reason: string) {
    if (this.useLocal) {
      const order = this.localOrders.get(orderId);
      if (!order) throw new Error('订单不存在');
      order.status = 'cancelled';
      order.cancelReason = reason;
      this.localOrders.set(orderId, order);
      this.logger?.info(`[OrderClient] 本地取消订单: ${orderId}`);
      return order;
    }

    try {
      const axios = await import('axios');
      const { data } = await axios.default.post(`${this.baseURL}/${orderId}/cancel`, { reason }, {
        headers: { 'x-internal-key': this.apiKey },
      });
      return data.data;
    } catch (err: any) {
      throw new Error(`取消订单失败: ${err.message}`);
    }
  }

  /**
   * 查询订单
   */
  async queryOrder(orderId: number) {
    if (this.useLocal) {
      const order = this.localOrders.get(orderId);
      if (!order) throw new Error('订单不存在');
      return order;
    }

    try {
      const axios = await import('axios');
      const { data } = await axios.default.get(`${this.baseURL}/${orderId}`, {
        headers: { 'x-internal-key': this.apiKey },
      });
      if (data.code !== 200) throw new Error(data.message || '查询订单失败');
      return data.data;
    } catch (err: any) {
      throw new Error(`查询订单失败: ${err.message}`);
    }
  }

  /**
   * 查询商家订单列表
   */
  async merchantOrders(params: {
    merchantId: number;
    homestayIds: number[];
    status?: string;
    page: number;
    pageSize: number;
  }) {
    if (this.useLocal) {
      const allOrders = Array.from(this.localOrders.values());
      const filtered = allOrders.filter(o => {
        const matchIds = params.homestayIds.length === 0 || params.homestayIds.includes(o.bizId);
        const matchStatus = !params.status || o.status === params.status;
        return matchIds && matchStatus;
      });
      const total = filtered.length;
      const start = (params.page - 1) * params.pageSize;
      const list = filtered.slice(start, start + params.pageSize);
      return { total, page: params.page, pageSize: params.pageSize, list };
    }

    try {
      const axios = await import('axios');
      const { data } = await axios.default.get(`${this.baseURL}/merchant/list`, {
        params: {
          bizType: 'lodging',
          bizIds: params.homestayIds.join(','),
          status: params.status,
          page: params.page,
          pageSize: params.pageSize,
        },
        headers: { 'x-internal-key': this.apiKey },
      });
      if (data.code !== 200) throw new Error(data.message || '查询订单失败');
      return data.data;
    } catch (err: any) {
      throw new Error(`查询订单失败: ${err.message}`);
    }
  }
}
