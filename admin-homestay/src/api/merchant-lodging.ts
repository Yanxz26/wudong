import request, { PageData } from '@utils/request';

// 民宿管理
export function getMerchantHomestays(params: { merchantId: number; page?: number; pageSize?: number }) {
  return request.get('/merchant/homestay', { params });
}
export function createHomestay(data: any) {
  return request.post('/merchant/homestay', data);
}
export function updateHomestay(id: number, data: any) {
  return request.put(`/merchant/homestay/${id}`, data);
}
export function toggleHomestayStatus(id: number, merchantId: number, status: number) {
  return request.put(`/merchant/homestay/${id}/status`, { merchantId, status });
}
export function deleteHomestay(id: number, merchantId: number) {
  return request.delete(`/merchant/homestay/${id}`, { params: { merchantId } });
}

// 房型管理
export function getRoomTypes(homestayId: number) {
  return request.get('/merchant/room-type', { params: { homestayId } });
}
export function createRoomType(data: any) {
  return request.post('/merchant/room-type', data);
}
export function updateRoomType(id: number, data: any) {
  return request.put(`/merchant/room-type/${id}`, data);
}
export function deleteRoomType(id: number) {
  return request.delete(`/merchant/room-type/${id}`);
}

// 房态日历
export function batchUpdateCalendar(data: any) {
  return request.post('/merchant/calendar/batch', data);
}
export function generateCalendar(homestayId: number, roomTypeId: number) {
  return request.post('/merchant/calendar/generate', { homestayId, roomTypeId });
}
export function getHomestayCalendar(homestayId: number, startDate: string, endDate: string) {
  return request.get(`/homestay/${homestayId}/calendar`, { params: { startDate, endDate } });
}

// 评价回复
export function getMerchantReviews(params: any) {
  return request.get('/merchant/reviews', { params });
}
export function replyReview(id: number, merchantId: number, reply: string) {
  return request.put(`/merchant/review/${id}/reply`, { merchantId, reply });
}

// 统计
export function getMerchantStats(merchantId: number) {
  return request.get('/merchant/stats', { params: { merchantId } });
}

// 订单
export function getMerchantOrders(params: { merchantId: number; status?: string; page?: number; pageSize?: number }) {
  return request.get('/merchant/orders', { params });
}
