import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { MENU_ITEMS } from '@/constants/menu';
import { useAuthStore } from '@/stores/auth';
import type { RoleList } from '@/types/permission';

// 路由表：描述“路径 -> 组件 -> 元信息（是否公开、角色权限）”
const routes: RouteRecordRaw[] = [
  {
    // 登录页：公开路由，不需要 token 也能访问
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true }
  },
  {
    // 主框架页：header + aside + content 的壳子
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/a',
    children: [
      {
        // 页面 A：仅 admin/editor 可访问
        path: '/a',
        name: 'PageA',
        component: () => import('@/views/PageAFormView.vue'),
        meta: { title: '列表页 A - 录入表单', roles: ['admin', 'editor'] as RoleList }
      },
      {
        // 页面 B：所有角色都可访问
        path: '/b',
        name: 'PageB',
        component: () => import('@/views/PageBListView.vue'),
        meta: { title: '页面 B - 配置列表', roles: ['admin', 'editor', 'viewer'] as RoleList }
      },
      {
        // 页面 C：仅 admin 可访问
        path: '/c',
        name: 'PageC',
        component: () => import('@/views/PageCTabsView.vue'),
        meta: { title: '页面 C - Tab 配置', roles: ['admin'] as RoleList }
      }
    ]
  },
  {
    // 兜底路由：未匹配到任何路径时统一重定向
    path: '/:pathMatch(.*)*',
    redirect: '/a'
  }
];

// 创建路由实例（history 模式 URL 无 #）
const router = createRouter({
  history: createWebHistory(),
  routes
});

// 获取默认首页（可按业务改成 dashboard）
function getDefaultPath() {
  return '/b';
}

// 根据当前用户角色，找到“第一个有权限访问”的菜单路径
function getFirstAccessiblePath() {
  const authStore = useAuthStore();
  const item = MENU_ITEMS.find((menu) => authStore.canAccess(menu.roles));
  return item?.path || getDefaultPath();
}

// 全局前置守卫：每次路由跳转前都会执行
router.beforeEach((to) => {
  const authStore = useAuthStore();

  // 1) 公开路由（例如登录页）直接放行
  if (to.meta.public) {
    // 已登录用户再访问登录页时，直接回到可访问首页
    if (authStore.isLoggedIn && to.path === '/login') {
      return getFirstAccessiblePath();
    }
    return true;
  }

  // 2) 非公开路由：先做登录校验
  if (!authStore.isLoggedIn) {
    // 记录目标地址，登录后可回跳
    return {
      path: '/login',
      query: { redirect: to.fullPath }
    };
  }

  // 3) 已登录后再做角色权限校验
  const roles = to.meta.roles as RoleList | undefined;
  if (roles && roles.length && !authStore.canAccess(roles)) {
    // 无权限时跳转到“当前角色可访问的首个页面”
    return getFirstAccessiblePath();
  }

  // 4) 通过所有校验，允许进入目标页
  return true;
});

export default router;
