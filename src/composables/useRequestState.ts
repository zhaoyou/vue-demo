import { ref } from 'vue';

// 通用请求状态封装：统一管理 loading / error，减少页面重复代码。
export function useRequestState() {
  const loading = ref(false);
  const errorMessage = ref('');

  async function run<T>(task: () => Promise<T>) {
    // 设计说明：用高阶函数包裹异步任务，让状态切换逻辑只写一次。
    loading.value = true;
    errorMessage.value = '';
    try {
      return await task();
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '请求失败';
      throw error;
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    errorMessage,
    run
  };
}
