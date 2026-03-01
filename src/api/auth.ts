import { request } from './request';
import type { LoginRequest, LoginResponse } from '@/types/auth';

// 认证模块 API：只负责“接口描述”，不处理 UI 或业务提示。
export function loginApi(payload: LoginRequest) {
  return request<LoginResponse>({
    url: '/auth/login',
    method: 'post',
    data: payload
  });
}

// 获取当前登录用户资料，用于页面刷新后恢复用户上下文。
export function getProfileApi() {
  return request<LoginResponse['userInfo']>({
    url: '/auth/profile',
    method: 'get'
  });
}
