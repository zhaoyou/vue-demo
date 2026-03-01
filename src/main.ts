import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import App from './App.vue';
import router from './router';
import '@/styles/index.css';

// 应用入口：在这里集中挂载插件与全局资源，确保初始化流程可追踪。
const app = createApp(App);
const pinia = createPinia();

// 设计说明：一次性全局注册图标，避免每个页面重复 import 图标组件。
Object.entries(ElementPlusIconsVue).forEach(([key, component]) => {
  app.component(key, component);
});

// 插件注册顺序：先状态、再路由、再 UI 组件库，最后挂载应用。
app.use(pinia);
app.use(router);
app.use(ElementPlus);
app.mount('#app');
