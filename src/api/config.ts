import { request } from './request';
import type {
  BusinessSettings,
  ConfigForm,
  ConfigListQuery,
  ConfigRecord,
  ConfigUpdatePayload,
  SaveSettingsPayload,
  SystemSettings
} from '@/types/config';
import type { PageResult } from '@/types/api';

// 配置模块 API：统一维护 A/B/C 三页所需接口，便于联调和复用。
export function createConfigApi(payload: ConfigForm) {
  return request<{ id: string }>({
    url: '/configs',
    method: 'post',
    data: payload
  });
}

// B 页列表查询：支持筛选与分页参数。
export function getConfigListApi(params: ConfigListQuery) {
  return request<PageResult<ConfigRecord>>({
    url: '/configs',
    method: 'get',
    params
  });
}

// B 页行内编辑保存。
export function updateConfigApi(payload: ConfigUpdatePayload) {
  return request<void>({
    url: `/configs/${payload.id}`,
    method: 'put',
    data: payload
  });
}

// B 页批量删除（建议后端做管理员权限校验）。
export function batchDeleteConfigApi(ids: string[]) {
  return request<void>({
    url: '/configs/batch',
    method: 'delete',
    data: { ids }
  });
}

// C 页系统配置读取。
export function getSystemSettingsApi() {
  return request<SystemSettings>({
    url: '/settings/system',
    method: 'get'
  });
}

// C 页业务配置读取。
export function getBusinessSettingsApi() {
  return request<BusinessSettings>({
    url: '/settings/business',
    method: 'get'
  });
}

// C 页统一保存（系统配置 + 业务配置）。
export function saveSettingsApi(payload: SaveSettingsPayload) {
  return request<void>({
    url: '/settings',
    method: 'put',
    data: payload
  });
}
