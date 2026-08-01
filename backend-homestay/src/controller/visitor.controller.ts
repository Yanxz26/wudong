import { Controller, Get, Post, Del, Body, Query, Param, Inject } from '@midwayjs/core';
import { ApiTags, ApiOperation, ApiQuery } from '@midwayjs/swagger';
import { HomestayService } from '../service/homestay.service';
import { CalendarService } from '../service/calendar.service';
import { BookService } from '../service/book.service';
import { CollectService } from '../service/collect.service';
import { ReviewService } from '../service/review.service';

/**
 * 游客前台接口
 * 基础路径: /api/lodging
 */
@ApiTags('游客端-民宿浏览')
@Controller('/api/lodging')
export class VisitorController {
  @Inject()
  homestayService: HomestayService;

  @Inject()
  calendarService: CalendarService;

  @Inject()
  bookService: BookService;

  @Inject()
  collectService: CollectService;

  @Inject()
  reviewService: ReviewService;

  // ==================== 民宿浏览 ====================

  @Get('/filter-options')
  @ApiOperation({ summary: '获取筛选选项（城市→区县树形数据）' })
  async filterOptions() {
    const tree = await this.homestayService.getFilterOptions();
    return { code: 200, message: 'success', data: tree };
  }

  @Get('/homestay/list')
  @ApiOperation({ summary: '民宿分页列表（多条件筛选）' })
  async homestayList(@Query() query: any) {
    const { city, district, village, minPrice, maxPrice, guests, checkIn, checkOut, keyword, sort, page = 1, pageSize = 20 } = query;
    const result = await this.homestayService.pageList({
      city, district, village,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      guests: guests ? Number(guests) : undefined,
      checkIn, checkOut, keyword, sort,
      page: Number(page),
      pageSize: Number(pageSize),
    });
    return { code: 200, message: 'success', data: result };
  }

  @Get('/homestay/detail/:id')
  @ApiOperation({ summary: '民宿详情（含房型/图片/设施/规则/评价摘要）' })
  async homestayDetail(@Param('id') id: number) {
    const detail = await this.homestayService.detail(id);
    if (!detail) {
      return { code: 404, message: '民宿不存在', data: null };
    }
    return { code: 200, message: 'success', data: detail };
  }

  @Get('/homestay/:id/calendar')
  @ApiOperation({ summary: '民宿房态日历' })
  async homestayCalendar(
    @Param('id') id: number,
    @Query('roomTypeId') roomTypeId?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    let result;
    if (roomTypeId) {
      result = await this.calendarService.getCalendar(Number(roomTypeId), startDate, endDate);
    } else {
      result = await this.calendarService.getHomestayCalendar(id, startDate || '', endDate || '');
    }
    return { code: 200, message: 'success', data: result };
  }

  @Get('/homestay/:id/reviews')
  @ApiOperation({ summary: '民宿评价列表' })
  async reviews(
    @Param('id') id: number,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const result = await this.reviewService.pageList(id, Number(page), Number(pageSize));
    return { code: 200, message: 'success', data: result };
  }

  // ==================== 预订 ====================

  @Post('/booking/preview')
  @ApiOperation({ summary: '预订预览（价格计算+库存检查）' })
  async bookingPreview(@Body() body: any) {
    const result = await this.bookService.preview({
      roomTypeId: Number(body.roomTypeId),
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      guestCount: Number(body.guestCount),
    });
    return { code: 200, message: 'success', data: result };
  }

  @Post('/booking/submit')
  @ApiOperation({ summary: '提交预订' })
  async bookingSubmit(@Body() body: any) {
    // 需要用户登录，从上下文获取userId
    const userId = body.userId || 1; // 实际应从 ctx.user 获取
    try {
      const result = await this.bookService.submit({
        userId,
        roomTypeId: Number(body.roomTypeId),
        homestayId: Number(body.homestayId),
        checkIn: body.checkIn,
        checkOut: body.checkOut,
        guestCount: Number(body.guestCount),
        guestInfo: body.guestInfo,
        remark: body.remark,
      });
      return { code: 200, message: '预订成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message || '预订失败', data: null };
    }
  }

  // ==================== 收藏 ====================

  @Post('/collect')
  @ApiOperation({ summary: '收藏民宿' })
  async collect(@Body() body: { userId: number; homestayId: number }) {
    const result = await this.collectService.collect(body.userId, body.homestayId);
    return { code: 200, message: '收藏成功', data: result };
  }

  @Del('/collect/:homestayId')
  @ApiOperation({ summary: '取消收藏' })
  async uncollect(
    @Param('homestayId') homestayId: number,
    @Query('userId') userId: number
  ) {
    const result = await this.collectService.uncollect(userId, homestayId);
    return { code: 200, message: '已取消收藏', data: result };
  }

  @Get('/collect/list')
  @ApiOperation({ summary: '我的收藏列表' })
  async collectList(
    @Query('userId') userId: number,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const result = await this.collectService.userCollects(userId, Number(page), Number(pageSize));
    return { code: 200, message: 'success', data: result };
  }

  // ==================== 评价 ====================

  @Post('/review')
  @ApiOperation({ summary: '发布评价' })
  async createReview(@Body() body: any) {
    try {
      const result = await this.reviewService.create(
        body.userId,
        body.homestayId,
        {
          orderId: Number(body.orderId),
          rating: Number(body.rating),
          content: body.content,
          images: body.images,
        }
      );
      return { code: 200, message: '评价发布成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
