<template>
  <div class="login-page">
    <el-card class="login-card" shadow="hover">
      <template #header>
        <div class="card-header">后台系统登录</div>
      </template>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="account-tip"
        title="演示账号：admin / editor / viewer，密码统一为 123456"
      />

      <!-- 设计说明：登录页只保留最小字段，聚焦认证流程本身。 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px" @keyup.enter="handleLogin">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="请输入账号" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" class="submit-btn" @click="handleLogin">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import { useRequestState } from '@/composables/useRequestState';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const { loading, run } = useRequestState();

const formRef = ref<FormInstance>();
const form = reactive({
  username: 'admin',
  password: '123456'
});

// 设计说明：基础表单规则示范“必填 + 长度”两类高频校验。
const rules: FormRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 位', trigger: 'blur' }
  ]
};

async function handleLogin() {
  if (!formRef.value) return;

  // 设计说明：表单先本地校验，确保“明显错误”不进入后端，减少无效请求。
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  await run(async () => {
    await authStore.login(form);
    ElMessage.success('登录成功');
    // 设计说明：登录后优先回跳原目标地址，未指定时进入默认业务页。
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/a';
    await router.push(redirect);
  });
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%);
}

.login-card {
  width: 420px;
}

.card-header {
  text-align: center;
  font-size: 18px;
  font-weight: 700;
}

.account-tip {
  margin-bottom: 16px;
}

.submit-btn {
  width: 100%;
}
</style>
