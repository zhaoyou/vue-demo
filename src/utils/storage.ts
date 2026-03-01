import { TOKEN_KEY, USER_INFO_KEY } from '@/constants/storage';
import type { UserInfo } from '@/types/auth';

// 本地存储工具：对 token/userInfo 的读写做统一封装。
export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function setUserInfo(userInfo: UserInfo) {
  localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
}

export function getUserInfo(): UserInfo | null {
  const raw = localStorage.getItem(USER_INFO_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserInfo;
  } catch {
    // 兜底：本地数据损坏时返回 null，避免应用崩溃。
    return null;
  }
}

export function clearUserInfo() {
  localStorage.removeItem(USER_INFO_KEY);
}
