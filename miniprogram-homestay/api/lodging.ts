/**
 * 住模块API接口封装
 */
import { get, post, del } from '../utils/request';

// 民宿列表
export function getHomestayList(params: Record<string, any>) {
  return get('/homestay/list', params);
}

// 民宿详情
export function getHomestayDetail(id: number) {
  return get(`/homestay/detail/${id}`);
}

// 房态日历
export function getCalendar(homestayId: number, params?: any) {
  return get(`/homestay/${homestayId}/calendar`, params);
}

// 评价列表
export function getReviews(homestayId: number, page = 1) {
  return get(`/homestay/${homestayId}/reviews`, { page, pageSize: 20 });
}

// 预订预览
export function previewBooking(data: any) {
  return post('/booking/preview', data);
}

// 提交预订
export function submitBooking(data: any) {
  return post('/booking/submit', data);
}

// 收藏
export function collectHomestay(userId: number, homestayId: number) {
  return post('/collect', { userId, homestayId });
}

// 取消收藏
export function uncollectHomestay(userId: number, homestayId: number) {
  return del(`/collect/${homestayId}`, { userId });
}

// 我的收藏
export function getMyCollects(userId: number, page = 1) {
  return get('/collect/list', { userId, page, pageSize: 20 });
}

// 发布评价
export function createReview(data: any) {
  return post('/review', data);
}
