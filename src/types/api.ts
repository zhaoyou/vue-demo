// 后端统一响应壳：所有接口都约定 code/message/data。
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// 分页响应模型：列表页统一复用。
export interface PageResult<T> {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 通用下拉选项模型。
export interface OptionItem {
  label: string;
  value: string | number;
}
