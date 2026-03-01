<template>
  <PageContainer title="页面 B - 配置列表">
    <el-card>
      <!-- 设计说明：筛选区与结果区分离，符合后台列表页常见信息架构。 -->
      <el-form :model="query" inline>
        <el-form-item label="关键字">
          <el-input v-model="query.keyword" placeholder="名称/编码" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.category" placeholder="全部" clearable style="width: 160px">
            <el-option label="系统" value="system" />
            <el-option label="业务" value="business" />
            <el-option label="权限" value="auth" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用状态">
          <el-select v-model="query.enabled" placeholder="全部" clearable style="width: 160px">
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <div class="table-toolbar">
        <el-alert
          title="设计说明：列表查询和编辑都走统一 API，保证真实项目可替换后端；编辑采用单行事务，避免多人协作时整表误改。"
          type="info"
          :closable="false"
          show-icon
        />
        <el-button
          v-if="canBatchDelete"
          type="danger"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDelete"
        >
          批量删除（{{ selectedIds.length }}）
        </el-button>
      </div>

      <el-table v-loading="loading" :data="tableData" border @selection-change="handleSelectionChange">
        <el-table-column v-if="canBatchDelete" type="selection" width="50" />
        <el-table-column prop="id" label="ID" min-width="140" />

        <el-table-column label="配置名称" min-width="180">
          <template #default="{ row }">
            <el-input v-if="isEditing(row.id)" v-model="editForm.name" />
            <span v-else>{{ row.name }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="code" label="配置编码" min-width="180" />

        <el-table-column label="分类" width="140">
          <template #default="{ row }">
            <el-select v-if="isEditing(row.id)" v-model="editForm.category" style="width: 100%">
              <el-option label="系统" value="system" />
              <el-option label="业务" value="business" />
              <el-option label="权限" value="auth" />
            </el-select>
            <span v-else>{{ row.category }}</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-switch v-if="isEditing(row.id)" v-model="editForm.enabled" />
            <el-tag v-else :type="row.enabled ? 'success' : 'danger'">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="优先级" width="120">
          <template #default="{ row }">
            <el-input-number v-if="isEditing(row.id)" v-model="editForm.priority" :min="1" :max="100" />
            <span v-else>{{ row.priority }}</span>
          </template>
        </el-table-column>

        <el-table-column label="描述" min-width="220">
          <template #default="{ row }">
            <el-input v-if="isEditing(row.id)" v-model="editForm.description" />
            <span v-else>{{ row.description }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="updatedAt" label="更新时间" min-width="180" />

        <el-table-column v-if="canEdit" label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <template v-if="isEditing(row.id)">
              <el-button type="primary" link @click="handleSaveRow(row.id)">保存</el-button>
              <el-button link @click="handleCancelEdit">取消</el-button>
            </template>
            <template v-else>
              <el-button type="primary" link @click="handleStartEdit(row)">编辑</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>
  </PageContainer>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import PageContainer from '@/components/common/PageContainer.vue';
import { batchDeleteConfigApi, getConfigListApi, updateConfigApi } from '@/api/config';
import { useRequestState } from '@/composables/useRequestState';
import { useAuthStore } from '@/stores/auth';
import type { ConfigRecord, ConfigUpdatePayload } from '@/types/config';

const { loading, run } = useRequestState();
const authStore = useAuthStore();

// 设计说明：权限位于视图层也做一次兜底，避免无权限按钮误展示。
const canEdit = computed(() => authStore.canAccess(['admin', 'editor']));
const canBatchDelete = computed(() => authStore.canAccess(['admin']));

const tableData = ref<ConfigRecord[]>([]);
const total = ref(0);
const selectedIds = ref<string[]>([]);
const editingId = ref('');

// 查询条件状态：集中在一个对象中，便于直接透传给接口层。
const query = reactive({
  keyword: '',
  category: '',
  enabled: undefined as boolean | undefined,
  page: 1,
  pageSize: 10
});

// 行编辑状态：只允许同一时刻编辑一行，降低状态复杂度。
const editForm = reactive<ConfigUpdatePayload>({
  id: '',
  name: '',
  category: '',
  enabled: true,
  priority: 10,
  description: ''
});

function isEditing(id: string) {
  return editingId.value === id;
}

function handleSelectionChange(rows: ConfigRecord[]) {
  selectedIds.value = rows.map((item) => item.id);
}

function handleStartEdit(row: ConfigRecord) {
  // 设计说明：行级编辑而非整表编辑，能将改动边界控制在单条记录，降低误改风险。
  editingId.value = row.id;
  Object.assign(editForm, {
    id: row.id,
    name: row.name,
    category: row.category,
    enabled: row.enabled,
    priority: row.priority,
    description: row.description
  });
}

function handleCancelEdit() {
  editingId.value = '';
}

async function handleSaveRow(id: string) {
  if (!editForm.name || !editForm.category || !editForm.description) {
    ElMessage.warning('名称、分类、描述不能为空');
    return;
  }

  await run(async () => {
    await updateConfigApi({ ...editForm, id });
    ElMessage.success('保存成功');
    editingId.value = '';
    await loadData();
  });
}

async function handleBatchDelete() {
  if (!selectedIds.value.length) return;

  // 设计说明：批量删除必须二次确认，避免误触导致不可逆数据丢失。
  await ElMessageBox.confirm('确认删除选中的配置项吗？此操作不可撤销。', '提示', {
    type: 'warning'
  });

  await run(async () => {
    await batchDeleteConfigApi(selectedIds.value);
    ElMessage.success('批量删除成功');
    selectedIds.value = [];
    if (tableData.value.length === 1 && query.page > 1) {
      query.page -= 1;
    }
    await loadData();
  });
}

async function loadData() {
  await run(async () => {
    const data = await getConfigListApi(query);
    tableData.value = data.records;
    total.value = data.total;
  });
}

function handleSearch() {
  query.page = 1;
  // 设计说明：搜索动作重置页码到 1，避免旧页码导致“有条件但无数据”的错觉。
  loadData();
}

function handleReset() {
  query.keyword = '';
  query.category = '';
  query.enabled = undefined;
  query.page = 1;
  query.pageSize = 10;
  loadData();
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.table-toolbar {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
