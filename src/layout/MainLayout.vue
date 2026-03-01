<template>
  <el-container class="layout-root">
    <el-header class="layout-header">
      <div class="brand">Vue Admin Demo</div>
      <div class="header-right">
        <div class="time">{{ currentTime }}</div>
        <div class="user">当前用户：{{ displayName }}（{{ currentRoleText }}）</div>
        <el-button type="danger" link @click="handleLogout">退出登录</el-button>
      </div>
    </el-header>

    <el-container class="layout-main">
      <el-aside width="220px" class="layout-aside">
        <el-menu
          :default-active="activePath"
          router
          class="menu"
          background-color="#001529"
          text-color="#bfcbd9"
          active-text-color="#409eff"
        >
          <!-- 设计说明：菜单来源于权限配置常量，避免页面里散落 hard-code 菜单规则。 -->
          <el-menu-item v-for="item in visibleMenus" :key="item.path" :index="item.path">
            <el-icon><component :is="iconMap[item.icon]" /></el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-main class="layout-content">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import dayjs from 'dayjs';
import { useRoute, useRouter } from 'vue-router';
import { Edit, List, Setting } from '@element-plus/icons-vue';
import { MENU_ITEMS } from '@/constants/menu';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// 设计说明：使用计算属性绑定当前路由和用户信息，确保 UI 与状态同步更新。
const activePath = computed(() => route.path);
const displayName = computed(() => authStore.userInfo?.displayName || '-');
const currentRoleText = computed(() => {
  const role = authStore.currentRole;
  if (role === 'admin') return '管理员';
  if (role === 'editor') return '编辑员';
  if (role === 'viewer') return '访客';
  return '-';
});
const currentTime = ref(dayjs().format('YYYY-MM-DD HH:mm:ss'));
const visibleMenus = computed(() => MENU_ITEMS.filter((item) => authStore.canAccess(item.roles)));

const iconMap = {
  Edit,
  List,
  Setting
};

let timer = 0;

onMounted(() => {
  // 设计说明：时间显示单独定时刷新，不和业务请求耦合，避免无效 re-render。
  timer = window.setInterval(() => {
    currentTime.value = dayjs().format('YYYY-MM-DD HH:mm:ss');
  }, 1000);
});

onUnmounted(() => {
  window.clearInterval(timer);
});

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.layout-root {
  height: 100vh;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1px solid #e4e7ed;
}

.brand {
  font-size: 18px;
  font-weight: 700;
  color: #1f2d3d;
}

.header-right {
  display: flex;
  gap: 16px;
  align-items: center;
  font-size: 14px;
  color: #606266;
}

.layout-main {
  height: calc(100vh - 60px);
}

.layout-aside {
  background: #001529;
}

.menu {
  border-right: none;
  height: 100%;
}

.layout-content {
  background: #f5f7fa;
}
</style>
