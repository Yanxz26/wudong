import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import MainLayout from '@components/Layout/MainLayout';

// 页面懒加载
const HomestayList = lazy(() => import('@pages/HomestayList'));
const HomestayDetail = lazy(() => import('@pages/HomestayDetail'));
const HomestayBook = lazy(() => import('@pages/HomestayBook'));
const UserOrders = lazy(() => import('@pages/user/HomestayOrder'));
const UserCollects = lazy(() => import('@pages/user/HomestayCollect'));

const PageLoading: React.FC = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <Spin size="large" tip="正在加载..." />
  </div>
);

const AppRouter: React.FC = () => {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<MainLayout />}>
          {/* 民宿列表首页 */}
          <Route path="/" element={<HomestayList />} />
          <Route path="/homestay" element={<HomestayList />} />

          {/* 民宿详情 */}
          <Route path="/homestay/:id" element={<HomestayDetail />} />

          {/* 预订页面（需登录） */}
          <Route path="/book/:homestayId" element={<HomestayBook />} />

          {/* 用户中心 */}
          <Route path="/user/orders" element={<UserOrders />} />
          <Route path="/user/collections" element={<UserCollects />} />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
