import type { RoleList } from '@/types/permission';

// 菜单模型：统一定义菜单路由、显示文案、图标和角色权限。
export interface MenuItem {
  path: '/a' | '/b' | '/c';
  name: 'PageA' | 'PageB' | 'PageC';
  label: string;
  icon: 'Edit' | 'List' | 'Setting';
  roles: RoleList;
}

// 菜单常量：路由守卫与布局菜单共用，避免两处配置不一致。
export const MENU_ITEMS: MenuItem[] = [
  {
    path: '/a',
    name: 'PageA',
    label: '列表页 A',
    icon: 'Edit',
    roles: ['admin', 'editor']
  },
  {
    path: '/b',
    name: 'PageB',
    label: '页面 B',
    icon: 'List',
    roles: ['admin', 'editor', 'viewer']
  },
  {
    path: '/c',
    name: 'PageC',
    label: '页面 C',
    icon: 'Setting',
    roles: ['admin']
  }
];
