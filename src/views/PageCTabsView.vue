<template>
  <PageContainer title="页面 C - Tab 配置">
    <el-card>
      <!-- 设计说明：使用 tab 将不同域的配置隔离，降低单页认知负担。 -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="系统配置" name="system">
          <el-form :model="systemForm" label-width="140px">
            <el-form-item label="应用名称">
              <el-input v-model="systemForm.appName" />
            </el-form-item>
            <el-form-item label="日志级别">
              <el-select v-model="systemForm.logLevel" style="width: 220px">
                <el-option label="Debug" value="debug" />
                <el-option label="Info" value="info" />
                <el-option label="Warn" value="warn" />
                <el-option label="Error" value="error" />
              </el-select>
            </el-form-item>
            <el-form-item label="会话超时(分钟)">
              <el-input-number v-model="systemForm.sessionTimeoutMinutes" :min="5" :max="1440" />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="业务配置" name="business">
          <el-form :model="businessForm" label-width="140px">
            <el-form-item label="是否需要审批">
              <el-switch v-model="businessForm.approvalRequired" />
            </el-form-item>
            <el-form-item label="默认负责人">
              <el-input v-model="businessForm.defaultOwner" />
            </el-form-item>
            <el-form-item label="最大批处理数">
              <el-input-number v-model="businessForm.maxBatchSize" :min="1" :max="9999" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="actions">
        <el-button type="primary" :loading="loading" @click="handleSave">保存配置</el-button>
      </div>
    </el-card>
  </PageContainer>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import PageContainer from '@/components/common/PageContainer.vue';
import {
  getBusinessSettingsApi,
  getSystemSettingsApi,
  saveSettingsApi
} from '@/api/config';
import { useRequestState } from '@/composables/useRequestState';

const activeTab = ref('system');
const { loading, run } = useRequestState();

// 系统配置与业务配置分开建模，避免字段混杂。
const systemForm = reactive({
  appName: '',
  logLevel: 'info' as 'debug' | 'info' | 'warn' | 'error',
  sessionTimeoutMinutes: 30
});

const businessForm = reactive({
  approvalRequired: false,
  defaultOwner: '',
  maxBatchSize: 100
});

async function loadSettings() {
  // 设计说明：两个配置源并发拉取，减少等待时间并保持页面状态一致性。
  await run(async () => {
    const [systemData, businessData] = await Promise.all([
      getSystemSettingsApi(),
      getBusinessSettingsApi()
    ]);

    Object.assign(systemForm, systemData);
    Object.assign(businessForm, businessData);
  });
}

async function handleSave() {
  await run(async () => {
    // 设计说明：保存时一次性提交两个配置块，避免前后端状态不一致。
    await saveSettingsApi({
      system: systemForm,
      business: businessForm
    });
    ElMessage.success('保存成功');
  });
}

onMounted(() => {
  loadSettings();
});
</script>

<style scoped>
.actions {
  display: flex;
  justify-content: flex-end;
}
</style>
