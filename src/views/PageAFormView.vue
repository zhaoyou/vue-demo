<template>
  <PageContainer title="列表页 A - 录入表单">
    <el-card>
      <el-alert
        title="示例覆盖了：必填校验、长度校验、日期选择、数字范围、状态开关、提交态与重置流程"
        type="info"
        show-icon
        :closable="false"
        class="mb-16"
      />

      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <!-- 设计说明：用栅格分组字段，模拟真实项目中“分区录入”的表单布局。 -->
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="配置名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入配置名称" maxlength="40" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配置编码" prop="code">
              <el-input v-model="form.code" placeholder="例如 CFG_ORDER_SWITCH" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
                <el-option label="系统" value="system" />
                <el-option label="业务" value="business" />
                <el-option label="权限" value="auth" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-input-number v-model="form.priority" :min="1" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="form.effectiveDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择生效日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否启用" prop="enabled">
              <el-switch v-model="form.enabled" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入配置描述"
            maxlength="300"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit">提交</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </PageContainer>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import PageContainer from '@/components/common/PageContainer.vue';
import { createConfigApi } from '@/api/config';
import { useRequestState } from '@/composables/useRequestState';
import type { ConfigForm } from '@/types/config';

const { loading, run } = useRequestState();
const formRef = ref<FormInstance>();

const initialForm: ConfigForm = {
  name: '',
  code: '',
  category: '',
  enabled: true,
  effectiveDate: '',
  priority: 10,
  description: ''
};

// 设计说明：通过初始快照做重置，避免逐字段手动回写。
const form = reactive<ConfigForm>({ ...initialForm });

const rules: FormRules = {
  name: [
    { required: true, message: '请输入配置名称', trigger: 'blur' },
    { min: 2, max: 40, message: '长度需在 2 到 40 字符之间', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入配置编码', trigger: 'blur' },
    { pattern: /^[A-Z0-9_]+$/, message: '只能包含大写字母、数字和下划线', trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  effectiveDate: [{ required: true, message: '请选择生效日期', trigger: 'change' }],
  priority: [{ required: true, message: '请输入优先级', trigger: 'change' }],
  description: [{ required: true, message: '请输入配置描述', trigger: 'blur' }]
};

function handleReset() {
  Object.assign(form, initialForm);
  formRef.value?.clearValidate();
}

async function handleSubmit() {
  if (!formRef.value) return;

  // 设计说明：提交前先做前端规则校验，再调用 API，保证交互即时反馈和接口幂等性。
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  await run(async () => {
    await createConfigApi(form);
    ElMessage.success('提交成功');
    // 设计说明：提交成功后重置表单，避免用户在“旧数据”基础上误操作第二次提交。
    handleReset();
  });
}
</script>

<style scoped>
.mb-16 {
  margin-bottom: 16px;
}
</style>
