import { Provide, Config } from '@midwayjs/core';
import axios from 'axios';

/**
 * 平台用户服务调用Client
 */
@Provide()
export class UserClient {
  @Config('commonService')
  commonService: {
    user: { baseURL: string; timeout: number };
  };

  @Config('internalApiKey')
  internalApiKey: string;

  private get baseURL(): string {
    return this.commonService?.user?.baseURL || 'http://127.0.0.1:3001/api/user';
  }

  async getUserInfo(userId: number) {
    const { data } = await axios.get(`${this.baseURL}/${userId}`, {
      headers: {
        'x-internal-key': this.internalApiKey || 'wudong-internal-key-2024',
      },
    });
    return data?.data;
  }
}
