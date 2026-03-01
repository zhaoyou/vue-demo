import dayjs from 'dayjs';

// 统一时间格式化工具，避免页面里重复写格式字符串。
export function formatDateTime(value: string | Date | number) {
  return dayjs(value).format('YYYY-MM-DD HH:mm:ss');
}
