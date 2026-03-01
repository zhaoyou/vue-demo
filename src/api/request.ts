import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';
import { useAuthStore } from '@/stores/auth';
import type { ApiResponse } from '@/types/api';
import { mockRequest } from '@/mock/server';

// Axios 实例：统一配置 baseURL 和超时，避免每个接口重复写。
const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000
});

instance.interceptors.request.use(
  (config) => {
    // 请求拦截：自动注入 token，实现“接口层统一鉴权”。
    const authStore = useAuthStore();
    if (authStore.token) {
      if (config.headers) {
        (config.headers as Record<string, string>).Authorization = `Bearer ${authStore.token}`;
      } else {
        config.headers = { Authorization: `Bearer ${authStore.token}` } as any;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse>) => {
    // 响应拦截：网络层 401 统一退出登录，其他错误统一提示。
    const authStore = useAuthStore();
    const status = error.response?.status;

    if (status === 401) {
      authStore.logout();
      router.push('/login');
      ElMessage.error('登录已过期，请重新登录');
      return Promise.reject(error);
    }

    const message = error.response?.data?.message || error.message || '网络异常';
    ElMessage.error(message);
    return Promise.reject(error);
  }
);

export async function request<T>(config: AxiosRequestConfig) {
  const authStore = useAuthStore();
  // 设计说明：通过环境变量切换 Mock/真实后端，保证学习与联调两套场景共存。
  const mockEnabled = import.meta.env.VITE_ENABLE_MOCK === 'true';

  if (authStore.token) {
    if (config.headers) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${authStore.token}`;
    } else {
      config.headers = { Authorization: `Bearer ${authStore.token}` } as any;
    }
  }

  const res = mockEnabled
    ? ((await mockRequest(config)) as ApiResponse<T>)
    : (await instance.request<ApiResponse<T>>(config)).data;

  // 业务层 401（例如 Mock 返回）也走统一处理分支。
  if (res.code === 401) {
    authStore.logout();
    router.push('/login');
    ElMessage.error('登录已过期，请重新登录');
    return Promise.reject(new Error(res.message || 'Unauthorized'));
  }

  // 统一业务错误出口，保持页面层代码简洁。
  if (res.code !== 0) {
    ElMessage.error(res.message || '业务处理失败');
    return Promise.reject(new Error(res.message || 'Business Error'));
  }
  return res.data;
}

export default instance;
