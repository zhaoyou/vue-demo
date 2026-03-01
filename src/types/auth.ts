import type { Role } from './permission';

// 登录请求体模型。
export interface LoginRequest {
  username: string;
  password: string;
}

// 登录成功后返回 token + 用户信息。
export interface LoginResponse {
  token: string;
  userInfo: UserInfo;
}

// 当前登录用户信息模型。
export interface UserInfo {
  userId: string;
  username: string;
  displayName: string;
  role: Role;
}
