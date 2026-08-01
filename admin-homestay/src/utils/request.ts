import axios, { AxiosResponse } from 'axios';
import { message } from 'antd';
import { useAuthStore } from '@store/useAuthStore';

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface PageData<T = any> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

const http = axios.create({
  baseURL: '/api/lodging',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// 请求拦截器
http.interceptors.request.use(
  (config) => {
    const { token } = useAuthStore.getState();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器 - 统一解包
http.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, message: msg, data } = response.data;
    if (code === 200) return data as any;
    if (code === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
      return Promise.reject(new Error('未登录'));
    }
    message.error(msg || '请求失败');
    return Promise.reject(new Error(msg));
  },
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    } else {
      message.error(error.message || '网络错误');
    }
    return Promise.reject(error);
  }
);

// 类型化请求方法
const request = {
  get<T = any>(url: string, config?: any): Promise<T> {
    return http.get(url, config) as any;
  },
  post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return http.post(url, data, config) as any;
  },
  put<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return http.put(url, data, config) as any;
  },
  delete<T = any>(url: string, config?: any): Promise<T> {
    return http.delete(url, config) as any;
  },
};

export default request;
