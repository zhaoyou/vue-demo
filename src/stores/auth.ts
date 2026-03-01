import { defineStore } from 'pinia';
import { loginApi } from '@/api/auth';
import type { LoginRequest, UserInfo } from '@/types/auth';
import type { Role, RoleList } from '@/types/permission';
import {
  clearToken,
  clearUserInfo,
  getToken,
  getUserInfo,
  setToken,
  setUserInfo
} from '@/utils/storage';
import { parseTokenPayload } from '@/utils/token';

// 认证状态：集中管理 token、用户信息和权限判断，避免散落在页面里。
interface AuthState {
  token: string;
  userInfo: UserInfo | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    // 初始化时从本地存储恢复会话，支持刷新页面不丢登录状态。
    token: getToken(),
    userInfo: getUserInfo()
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    currentRole: (state): Role | null => {
      // 优先从 token 解析角色，确保权限来源和后端鉴权一致。
      const payload = parseTokenPayload(state.token);
      if (payload?.role) return payload.role;
      return state.userInfo?.role || null;
    }
  },
  actions: {
    async login(payload: LoginRequest) {
      // 登录成功后同时写入内存 + 本地存储，保证刷新可恢复。
      const data = await loginApi(payload);
      this.token = data.token;
      this.userInfo = data.userInfo;
      setToken(data.token);
      setUserInfo(data.userInfo);
    },
    logout() {
      // 退出时清理所有会话数据，避免脏状态残留。
      this.token = '';
      this.userInfo = null;
      clearToken();
      clearUserInfo();
    },
    canAccess(roles: RoleList) {
      // 权限兜底：无角色要求直接放行；有角色要求必须命中当前角色。
      if (!roles.length) return true;
      if (!this.currentRole) return false;
      return roles.includes(this.currentRole);
    }
  }
});
