import { Provide } from '@midwayjs/core';

@Provide()
export class OssClient {
  /** 图片上传（调用平台统一OSS服务） */
  async upload() { return { url: '' }; }
}
