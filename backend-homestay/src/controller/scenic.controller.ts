import { Controller, Get, Query, Inject } from '@midwayjs/core';
import { ApiTags, ApiOperation } from '@midwayjs/swagger';
import { HomestayService } from '../service/homestay.service';
import { CacheService } from '../service/cache.service';

@ApiTags('景点列表')
@Controller('/api/scenic')
export class ScenicController {
  @Inject()
  homestayService: HomestayService;

  @Inject()
  cacheService: CacheService;

  @Get('/list')
  @ApiOperation({ summary: '景点列表（Redis 缓存）' })
  async list(@Query() query: any) {
    const {
      city,
      district,
      village,
      minPrice,
      maxPrice,
      guests,
      checkIn,
      checkOut,
      keyword,
      sort,
      page = 1,
      pageSize = 20,
    } = query;

    const cacheKey = `scenic:list:${[
      city || '',
      district || '',
      village || '',
      minPrice || '',
      maxPrice || '',
      guests || '',
      checkIn || '',
      checkOut || '',
      keyword || '',
      sort || '',
      Number(page),
      Number(pageSize),
    ].join('|')}`;

    const result = await this.cacheService.getOrSet(cacheKey, async () => {
      return await this.homestayService.pageList({
        city,
        district,
        village,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        guests: guests ? Number(guests) : undefined,
        checkIn,
        checkOut,
        keyword,
        sort,
        page: Number(page),
        pageSize: Number(pageSize),
      });
    }, 300);

    return { code: 200, message: 'success', data: result };
  }
}
