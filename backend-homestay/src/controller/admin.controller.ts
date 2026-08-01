import { Controller, Get, Put, Post, Del, Body, Query, Param, Inject } from '@midwayjs/core';
import { ApiTags, ApiOperation } from '@midwayjs/swagger';
import { HomestayService } from '../service/homestay.service';
import { ReviewService } from '../service/review.service';
import { AdminService } from '../service/admin.service';

/**
 * 平台管理员接口
 * 基础路径: /api/lodging/admin
 */
@ApiTags('平台管理员-审核管理')
@Controller('/api/lodging/admin')
export class AdminController {
  @Inject()
  homestayService: HomestayService;

  @Inject()
  reviewService: ReviewService;

  @Inject()
  adminService: AdminService;

  // ==================== 民宿审核 ====================

  @Get('/homestay')
  @ApiOperation({ summary: '全平台民宿列表（含各状态）' })
  async homestayList(
    @Query('status') status?: number,
    @Query('keyword') keyword?: string,
    @Query('city') city?: string,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const result = await this.homestayService.adminList({
      status: status !== undefined ? Number(status) : undefined,
      keyword,
      city,
      page: Number(page),
      pageSize: Number(pageSize),
    });
    return { code: 200, message: 'success', data: result };
  }

  @Put('/homestay/:id/audit')
  @ApiOperation({ summary: '审核民宿（通过/驳回）' })
  async auditHomestay(
    @Param('id') id: number,
    @Body() body: { status: number; remark?: string }
  ) {
    const result = await this.homestayService.audit(id, body.status, body.remark || '');
    if (!result) return { code: 404, message: '民宿不存在', data: null };
    return { code: 200, message: '审核完成', data: result };
  }

  @Put('/homestay/:id/force-offline')
  @ApiOperation({ summary: '强制下架民宿' })
  async forceOffline(@Param('id') id: number) {
    const result = await this.homestayService.audit(id, 3, '平台强制下架');
    return { code: 200, message: '已强制下架', data: result };
  }

  // ==================== 评价管理 ====================

  @Get('/review-homestays')
  @ApiOperation({ summary: '获取有评价的民宿列表（供筛选下拉）' })
  async reviewHomestays() {
    const result = await this.reviewService.getReviewHomestayOptions();
    return { code: 200, message: 'success', data: result };
  }

  @Get('/reviews')
  @ApiOperation({ summary: '全平台评价列表' })
  async reviews(
    @Query('homestayId') homestayId?: number,
    @Query('status') status?: number,
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20
  ) {
    const result = await this.reviewService.adminReviews({
      homestayId: homestayId ? Number(homestayId) : undefined,
      status: status !== undefined ? Number(status) : undefined,
      page: Number(page),
      pageSize: Number(pageSize),
    });
    return { code: 200, message: 'success', data: result };
  }

  @Put('/review/:id/hide')
  @ApiOperation({ summary: '隐藏/显示评价' })
  async toggleReview(
    @Param('id') id: number,
    @Body() body: { status: number }
  ) {
    try {
      const result = await this.reviewService.toggleStatus(id, body.status);
      return { code: 200, message: '操作成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  // ==================== 管理员账号管理 ====================

  @Get('/account')
  @ApiOperation({ summary: '管理员账号列表' })
  async accountList(
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
    @Query('keyword') keyword?: string
  ) {
    try {
      const result = await this.adminService.list({ page: Number(page), pageSize: Number(pageSize), keyword });
      return { code: 200, message: 'success', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Post('/account')
  @ApiOperation({ summary: '新增管理员账号' })
  async createAccount(@Body() body: {
    username: string;
    password: string;
    role?: string;
    realName?: string;
    phone?: string;
  }) {
    try {
      const result = await this.adminService.create(body);
      return { code: 200, message: '创建成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Put('/account/:id')
  @ApiOperation({ summary: '编辑管理员账号' })
  async updateAccount(
    @Param('id') id: number,
    @Body() body: {
      role?: string;
      realName?: string;
      phone?: string;
      status?: number;
      password?: string;
    }
  ) {
    try {
      const result = await this.adminService.update(id, body);
      return { code: 200, message: '更新成功', data: result };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Del('/account/:id')
  @ApiOperation({ summary: '删除管理员账号' })
  async deleteAccount(@Param('id') id: number) {
    try {
      await this.adminService.delete(id);
      return { code: 200, message: '删除成功', data: null };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }

  @Get('/stats')
  @ApiOperation({ summary: '全局统计数据（多维度）' })
  async globalStats() {
    try {
      const { list, total } = await this.homestayService.adminList({ page: 1, pageSize: 1000 });

      // 状态分布
      const pending = list.filter((h: any) => h.status === 0).length;
      const approved = list.filter((h: any) => h.status === 1).length;
      const rejected = list.filter((h: any) => h.status === 2).length;
      const offline = list.filter((h: any) => h.status === 3).length;

      // 评分相关
      const totalReviews = list.reduce((s: number, h: any) => s + (h.reviewCount || 0), 0);
      const rated = list.filter((h: any) => h.reviewCount > 0);
      const avgRating = rated.length > 0
        ? Math.round(rated.reduce((s: number, h: any) => s + Number(h.avgRating || 0), 0) / rated.length * 10) / 10
        : 0;

      // 城市分布 Top10
      const cityMap: Record<string, number> = {};
      list.forEach((h: any) => {
        const c = h.city || '未知';
        cityMap[c] = (cityMap[c] || 0) + 1;
      });
      const cityDistribution = Object.entries(cityMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([city, count]) => ({ city, count }));

      // 评分分布
      const ratingDist = { '4.5-5.0': 0, '4.0-4.5': 0, '3.5-4.0': 0, '3.0-3.5': 0, '<3.0': 0 };
      rated.forEach((h: any) => {
        const r = Number(h.avgRating);
        if (r >= 4.5) ratingDist['4.5-5.0']++;
        else if (r >= 4.0) ratingDist['4.0-4.5']++;
        else if (r >= 3.5) ratingDist['3.5-4.0']++;
        else if (r >= 3.0) ratingDist['3.0-3.5']++;
        else ratingDist['<3.0']++;
      });

      // 价格区间分布
      const priceDist = { '0-200': 0, '200-400': 0, '400-600': 0, '600+': 0 };
      list.forEach((h: any) => {
        const p = Number(h.minPrice || 0);
        if (p < 200) priceDist['0-200']++;
        else if (p < 400) priceDist['200-400']++;
        else if (p < 600) priceDist['400-600']++;
        else priceDist['600+']++;
      });

      // 商家统计
      const merchantIds = new Set(list.map((h: any) => h.merchantId));

      return {
        code: 200, message: 'success',
        data: {
          totalHomestays: total, pending, approved, rejected, offline,
          totalReviews, avgRating,
          activeMerchants: merchantIds.size,
          cityDistribution,
          ratingDistribution: Object.entries(ratingDist).map(([range, count]) => ({ range, count })),
          priceDistribution: Object.entries(priceDist).map(([range, count]) => ({ range, count })),
        },
      };
    } catch (err: any) {
      return { code: 400, message: err.message, data: null };
    }
  }
}
