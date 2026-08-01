import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import AdminLayout from '../layouts/AdminLayout';

// 懒加载页面
const Login = lazy(() => import('@pages/Login'));
const HomestayManage = lazy(() => import('@pages/merchant/HomestayManage'));
const RoomTypeManage = lazy(() => import('@pages/merchant/RoomTypeManage'));
const CalendarManage = lazy(() => import('@pages/merchant/CalendarManage'));
const OrderManage = lazy(() => import('@pages/merchant/OrderManage'));
const ReviewManage = lazy(() => import('@pages/merchant/ReviewManage'));
const DataStats = lazy(() => import('@pages/merchant/DataStats'));
const HomestayAudit = lazy(() => import('@pages/admin/HomestayAudit'));
const AllReviewManage = lazy(() => import('@pages/admin/AllReviewManage'));
const HomestayGlobalStats = lazy(() => import('@pages/admin/HomestayGlobalStats'));
const AdminManage = lazy(() => import('@pages/admin/AdminManage'));

const PageLoading: React.FC = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" />
  </div>
);

const AppRouter: React.FC = () => {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* 商家后台 */}
        <Route path="/merchant" element={<AdminLayout />}>
          <Route index element={<Navigate to="/merchant/homestay" replace />} />
          <Route path="homestay" element={<HomestayManage />} />
          <Route path="room-type" element={<RoomTypeManage />} />
          <Route path="calendar" element={<CalendarManage />} />
          <Route path="orders" element={<OrderManage />} />
          <Route path="reviews" element={<ReviewManage />} />
          <Route path="stats" element={<DataStats />} />
        </Route>

        {/* 平台管理员后台 */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/homestay-audit" replace />} />
          <Route path="homestay-audit" element={<HomestayAudit />} />
          <Route path="reviews" element={<AllReviewManage />} />
          <Route path="stats" element={<HomestayGlobalStats />} />
          <Route path="admins" element={<AdminManage />} />
        </Route>

        {/* 默认跳转到登录 */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
