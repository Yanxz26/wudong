/**
 * RBAC 角色权限控制
 * 住模块角色定义：merchant（商家）、admin（平台管理员）
 */

import { useAuthStore } from '@store/useAuthStore';

export type RoleType = 'merchant' | 'admin';

/**
 * 检查当前用户是否拥有指定角色
 */
export function hasRole(role: RoleType): boolean {
  const { user } = useAuthStore.getState();
  return user?.role === role;
}

/**
 * 检查是否为商家角色
 */
export function isMerchant(): boolean {
  return hasRole('merchant');
}

/**
 * 检查是否为管理员角色
 */
export function isAdmin(): boolean {
  return hasRole('admin');
}

/**
 * 路由访问权限映射
 */
export const routeAccess: Record<string, RoleType[]> = {
  // 商家页面
  '/merchant/homestay': ['merchant'],
  '/merchant/room-type': ['merchant'],
  '/merchant/calendar': ['merchant'],
  '/merchant/orders': ['merchant'],
  '/merchant/reviews': ['merchant'],
  '/merchant/stats': ['merchant'],
  // 管理员页面
  '/admin/homestay-audit': ['admin'],
  '/admin/reviews': ['admin'],
  '/admin/stats': ['admin'],
};
