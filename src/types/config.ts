// A 页录入表单模型。
export interface ConfigForm {
  name: string;
  code: string;
  category: string;
  enabled: boolean;
  effectiveDate: string;
  priority: number;
  description: string;
}

// 配置记录模型（列表展示用）。
export interface ConfigRecord extends ConfigForm {
  id: string;
  updatedAt: string;
  createdBy: string;
}

// B 页行编辑提交模型。
export interface ConfigUpdatePayload {
  id: string;
  name: string;
  category: string;
  enabled: boolean;
  priority: number;
  description: string;
}

// B 页查询条件模型。
export interface ConfigListQuery {
  keyword?: string;
  category?: string;
  enabled?: boolean;
  page: number;
  pageSize: number;
}

// C 页系统配置模型。
export interface SystemSettings {
  appName: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  sessionTimeoutMinutes: number;
}

// C 页业务配置模型。
export interface BusinessSettings {
  approvalRequired: boolean;
  defaultOwner: string;
  maxBatchSize: number;
}

// C 页保存载荷模型。
export interface SaveSettingsPayload {
  system: SystemSettings;
  business: BusinessSettings;
}
