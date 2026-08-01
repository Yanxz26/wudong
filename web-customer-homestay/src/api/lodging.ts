import request, { PageData } from '@utils/request';

// === 类型定义 ===

export interface HomestaySummary {
  id: number;
  name: string;
  province: string;
  city: string;
  district: string;
  village: string;
  address: string;
  coverImage: string;
  minPrice: number;
  avgRating: number;
  reviewCount: number;
  status: number;
}

export interface HomestayDetail extends HomestaySummary {
  description: string;
  longitude: number;
  latitude: number;
  images: HomestayImage[];
  facilities: HomestayFacility[];
  roomTypes: RoomType[];
  checkinRule: CheckinRule | null;
  reviewSummary: { avgRating: number; count: number };
}

export interface HomestayImage {
  id: number;
  url: string;
  sortOrder: number;
  type: number;
}

export interface HomestayFacility {
  id: number;
  name: string;
  icon: string;
  category: string;
}

export interface RoomType {
  id: number;
  homestayId: number;
  name: string;
  maxGuests: number;
  roomCount: number;
  bedType: string;
  areaSqm: number;
  floor: string;
  hasWindow: number;
  basePrice: number;
  weekendPrice: number;
  images: string[];
  facilities: string[];
}

export interface CheckinRule {
  checkInTime: string;
  checkOutTime: string;
  requireIdCard: number;
  acceptPets: number;
  cancellationPolicy: string;
}

export interface CalendarItem {
  date: string;
  availableCount: number;
  price: number;
  status: number;
}

export interface ReviewItem {
  id: number;
  userId: number;
  rating: number;
  content: string;
  images: string[];
  merchantReply: string;
  createdAt: string;
}

export interface BookingPreview {
  available: boolean;
  nights: number;
  totalPrice: number;
  breakdown: Array<{ date: string; price: number }>;
}

export interface BookingResult {
  orderId: number;
  orderSn: string;
  totalPrice: number;
  nights: number;
  checkIn: string;
  checkOut: string;
}

// === API 函数 ===

/** 筛选选项（城市→区县树形数据） */
export function getFilterOptions() {
  return request.get<any, Record<string, Record<string, string[]>>>('/filter-options');
}

/** 民宿分页列表 */
export function getHomestayList(params: Record<string, any>) {
  return request.get<any, PageData<HomestaySummary>>('/homestay/list', { params });
}

/** 民宿详情 */
export function getHomestayDetail(id: number) {
  return request.get<any, HomestayDetail>(`/homestay/detail/${id}`);
}

/** 房态日历 */
export function getHomestayCalendar(id: number, params?: { roomTypeId?: number; startDate?: string; endDate?: string }) {
  return request.get<any, CalendarItem[]>(`/homestay/${id}/calendar`, { params });
}

/** 评价列表 */
export function getReviews(homestayId: number, page = 1, pageSize = 20) {
  return request.get<any, PageData<ReviewItem>>(`/homestay/${homestayId}/reviews`, { params: { page, pageSize } });
}

/** 预订预览 */
export function previewBooking(data: { roomTypeId: number; checkIn: string; checkOut: string; guestCount: number }) {
  return request.post<any, BookingPreview>('/booking/preview', data);
}

/** 提交预订 */
export function submitBooking(data: {
  userId: number;
  roomTypeId: number;
  homestayId: number;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  guestInfo: { name: string; phone: string; idCard?: string };
  remark?: string;
}) {
  return request.post<any, BookingResult>('/booking/submit', data);
}

/** 收藏民宿 */
export function collectHomestay(userId: number, homestayId: number) {
  return request.post('/collect', { userId, homestayId });
}

/** 取消收藏 */
export function uncollectHomestay(userId: number, homestayId: number) {
  return request.delete(`/collect/${homestayId}`, { params: { userId } });
}

/** 我的收藏 */
export function getMyCollects(userId: number, page = 1, pageSize = 20) {
  return request.get<any, PageData<{ homestay: HomestaySummary }>>('/collect/list', { params: { userId, page, pageSize } });
}

/** 发布评价 */
export function createReview(data: {
  userId: number;
  homestayId: number;
  orderId: number;
  rating: number;
  content: string;
  images?: string[];
}) {
  return request.post('/review', data);
}
