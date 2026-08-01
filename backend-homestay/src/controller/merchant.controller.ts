import { Controller, Get, Post, Put, Del, Body, Query, Param, Inject } from '@midwayjs/core';
import { ApiTags, ApiOperation } from '@midwayjs/swagger';
import { HomestayService } from '../service/homestay.service';
import { RoomTypeService } from '../service/room-type.service';
import { CalendarService } from '../service/calendar.service';
import { ReviewService } from '../service/review.service';
import { MerchantStatService } from '../service/merchant-stat.service';
import { OrderClient } from '../client/order.client';
import { CacheService } from '../service/cache.service';

/**
 * 商家后台接口
 * 基础路径: /api/lodging/merchant
 */
@ApiTags('商家端-民宿管理')
@Controller('/api/lodging/merchant')
export class MerchantController {
  @Inject()
  homestayService: HomestayService;

  @Inject()
  roomTypeService: RoomTypeService;

  @Inject()
  calendarService: CalendarService;

  @Inject()
  reviewService: ReviewService;

  @Inject()
  merchantStatService: MerchantStatService;

  @Inject()
  orderClient: OrderClient;

  @Inject()
  cacheService: CacheService;

  // ==================== 民宿管理 ====================

  @Get('/homestay')
  @ApiOperation({ summary: '商家民宿列表' })
  async homestayList(
    @Query('merchantId') merchantId: number,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const result = await this.homestayService.merchantList(merchantId, Number(page), Number(pageSize));
    return { code: 200, message: 'success', data: result };
  }

  @Post('/homestay')
  @ApiOperation({ summary: '新增民宿' })
  async createHomestay(@Body() body: any) {
    const result = await this.homestayService.create(body.merchantId, body);
    await this.cacheService.delByPrefix('scenic:list:');
    return { code: 200, message: '创建成功', data: result };
  }

  @Put('/homestay/:id')
  @ApiOperation({ summary: '编辑民宿' })
  async updateHomestay(
    @Param('id') id: number,
    @Body() body: any
  ) {
    const result = await this.homestayService.update(id, body.merchantId, body);
    if (!result) return { code: 404, message: '民宿不存在或无权限', data: null };
    await this.cacheService.delByPrefix('scenic:list:');
    return { code: 200, message: '更新成功', data: result };
  }

  @Put('/homestay/:id/status')
  @ApiOperation({ summary: '上下架民宿' })
  async toggleStatus(
    @Param('id') id: number,
    @Body() body: { merchantId: number; status: number }
  ) {
    const result = await this.homestayService.toggleStatus(id, body.merchantId, body.status);
    if (!result) return { code: 404, message: '民宿不存在', data: null };
    await this.cacheService.delByPrefix('scenic:list:');
    return { code: 200, message: '操作成功', data: result };
  }

  @Del('/homestay/:id')
  @ApiOperation({ summary: '删除民宿（软删除）' })
  async deleteHomestay(
    @Param('id') id: number,
    @Query('merchantId') merchantId: number
  ) {
    const result = await this.homestayService.softDelete(id, merchantId);
    if (!result) return { code: 404, message: '民宿不存在', data: null };
    await this.cacheService.delByPrefix('scenic:list:');
    return { code: 200, message: '删除成功', data: null };
  }

  // ==================== 房型管理 ====================

  @Get('/room-type')
  @ApiOperation({ summary: '房型列表' })
  async roomTypeList(@Query('homestayId') homestayId: number) {
    const result = await this.roomTypeService.listByHomestay(homestayId);
    return { code: 200, message: 'success', data: result };
  }

  @Post('/room-type')
  @ApiOperation({ summary: '新增房型' })
  async createRoomType(@Body() body: any) {
    const result = await this.roomTypeService.create(body);
    return { code: 200, message: '创建成功', data: result };
  }

  @Put('/room-type/:id')
  @ApiOperation({ summary: '编辑房型' })
  async updateRoomType(@Param('id') id: number, @Body() body: any) {
    const result = await this.roomTypeService.update(id, body);
    if (!result) return { code: 404, message: '房型不存在', data: null };
    return { code: 200, message: '更新成功', data: result };
  }

  @Del('/room-type/:id')
  @ApiOperation({ summary: '删除房型' })
  async deleteRoomType(@Param('id') id: number) {
    const result = await this.roomTypeService.softDelete(id);
    if (!result) return { code: 404, message: '房型不存在', data: null };
    return { code: 200, message: '删除成功', data: null };
  }

  // ==================== 房态日历管理 ====================

  @Post('/calendar/batch')
  @ApiOperation({ summary: '批量更新房态日历' })
  async batchUpdateCalendar(@Body() body: any) {
    const result = await this.calendarService.batchUpdate(
      body.homestayId,
      body.roomTypeId,
      body.updates
    );
    return { code: 200, message: '批量更新成功', data: result };
  }

  @Post('/calendar/generate')
  @ApiOperation({ summary: '生成90天房态日历' })
  async generateCalendar(@Body() body: { homestayId: number; roomTypeId: number }) {
    const result = await this.calendarService.generateCalendar(body.homestayId, body.roomTypeId);
    return { code: 200, message: '日历生成成功', data: result };
  }

  // ==================== 评价管理 ====================

  @Get('/reviews')
  @ApiOperation({ summary: '商家评价列表' })
  async reviews(
    @Query('merchantId') merchantId: number,
    @Query('homestayIds') homestayIds: string,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const ids = homestayIds ? homestayIds.split(',').map(Number) : [];
    const result = await this.reviewService.merchantReviews(merchantId, ids, Number(page), Number(pageSize));
    return { code: 200, message: 'success', data: result };
  }

  @Put('/review/:id/reply')
  @ApiOperation({ summary: '回复评价' })
  async replyReview(
    @Param('id') id: number,
    @Body() body: { merchantId: number; reply: string }
  ) {
    try {
      const result = await this.reviewService.merchantReply(id, body.merchantId, body.reply);
      return { code: 200, message: '回复成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  // ==================== 订单管理 ====================

  @Get('/orders')
  @ApiOperation({ summary: '商家订单列表' })
  async orderList(
    @Query('merchantId') merchantId: number,
    @Query('status') status: string,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    // 获取商家所有民宿ID
    const { list } = await this.homestayService.merchantList(merchantId, 1, 1000);
    const homestayIds = list.map(h => h.id);
    try {
      const result = await this.orderClient.merchantOrders({
        merchantId: Number(merchantId),
        homestayIds,
        status: status || undefined,
        page: Number(page),
        pageSize: Number(pageSize),
      });
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 200, message: 'success', data: { total: 0, page: Number(page), pageSize: Number(pageSize), list: [] } };
    }
  }

  // ==================== 数据统计 ====================

  @Get('/stats')
  @ApiOperation({ summary: '商家经营数据看板' })
  async stats(@Query('merchantId') merchantId: number) {
    const result = await this.merchantStatService.dashboard(merchantId);
    return { code: 200, message: 'success', data: result };
  }
}
