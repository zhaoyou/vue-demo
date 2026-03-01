<template>
  <div class="page-container">
    <div class="page-title-row">
      <h2 class="page-title">{{ title }}</h2>
      <div>
        <!-- 设计说明：保留 extra 插槽，统一页面右上角扩展位（新增按钮、刷新按钮等）。 -->
        <slot name="extra" />
      </div>
    </div>
    <!-- 设计说明：默认插槽承载页面主内容，保证所有页面容器结构一致。 -->
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
}>();
</script>

<style scoped>
.page-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2d3d;
}
</style>
