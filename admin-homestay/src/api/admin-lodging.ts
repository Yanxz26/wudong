import request from '@utils/request';

// 民宿审核
export function getAdminHomestays(params: any) {
  return request.get('/admin/homestay', { params });
}
export function auditHomestay(id: number, status: number, remark?: string) {
  return request.put(`/admin/homestay/${id}/audit`, { status, remark });
}
export function forceOfflineHomestay(id: number) {
  return request.put(`/admin/homestay/${id}/force-offline`);
}

// 评价管理
export function getAdminReviews(params: any) {
  return request.get('/admin/reviews', { params });
}
export function hideReview(id: number, status: number) {
  return request.put(`/admin/review/${id}/hide`, { status });
}
export function getReviewHomestayOptions() {
  return request.get('/admin/review-homestays');
}

// 管理员账号管理
export function getAdminAccounts(params?: { page?: number; pageSize?: number; keyword?: string }) {
  return request.get('/admin/account', { params });
}
export function createAdminAccount(data: { username: string; password: string; role?: string; realName?: string; phone?: string }) {
  return request.post('/admin/account', data);
}
export function updateAdminAccount(id: number, data: { role?: string; realName?: string; phone?: string; status?: number; password?: string }) {
  return request.put(`/admin/account/${id}`, data);
}
export function deleteAdminAccount(id: number) {
  return request.delete(`/admin/account/${id}`);
}

// 全局统计
export function getAdminStats() {
  return request.get('/admin/stats');
}
