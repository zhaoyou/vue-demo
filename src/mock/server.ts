import type { AxiosRequestConfig } from 'axios';
import type { ApiResponse, PageResult } from '@/types/api';
import type { LoginResponse, UserInfo } from '@/types/auth';
import type {
  BusinessSettings,
  ConfigForm,
  ConfigListQuery,
  ConfigRecord,
  SaveSettingsPayload,
  SystemSettings
} from '@/types/config';
import type { Role } from '@/types/permission';
import { createDemoToken, parseTokenPayload } from '@/utils/token';

// Mock 持久化 key：使用 localStorage 模拟数据库。
const DB_KEY = 'admin_demo_mock_db';

type UserCredential = UserInfo & { password: string };

interface MockDB {
  users: UserCredential[];
  configs: ConfigRecord[];
  settings: SaveSettingsPayload;
}

// 演示初始化数据：包含三种角色和基础配置。
const defaultDb: MockDB = {
  users: [
    {
      userId: 'u1001',
      username: 'admin',
      password: '123456',
      displayName: '管理员',
      role: 'admin'
    },
    {
      userId: 'u1002',
      username: 'editor',
      password: '123456',
      displayName: '编辑员',
      role: 'editor'
    },
    {
      userId: 'u1003',
      username: 'viewer',
      password: '123456',
      displayName: '访客',
      role: 'viewer'
    }
  ],
  configs: [
    {
      id: 'cfg_1001',
      name: '订单开关',
      code: 'CFG_ORDER_SWITCH',
      category: 'business',
      enabled: true,
      effectiveDate: '2026-03-01',
      priority: 10,
      description: '控制订单模块功能开关',
      updatedAt: '2026-03-01 10:00:00',
      createdBy: 'admin'
    },
    {
      id: 'cfg_1002',
      name: '审计日志保留天数',
      code: 'CFG_AUDIT_LOG_DAYS',
      category: 'system',
      enabled: true,
      effectiveDate: '2026-03-01',
      priority: 20,
      description: '系统日志保留天数',
      updatedAt: '2026-03-01 10:00:00',
      createdBy: 'admin'
    }
  ],
  settings: {
    system: {
      appName: '后台管理系统',
      logLevel: 'info',
      sessionTimeoutMinutes: 30
    },
    business: {
      approvalRequired: true,
      defaultOwner: 'zhangsan',
      maxBatchSize: 100
    }
  }
};

// 统一时间格式，用于记录“更新时间”字段。
function nowString() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

// 读取“数据库”，首次访问时自动初始化。
function getDb() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(defaultDb));
    return structuredClone(defaultDb);
  }

  try {
    return JSON.parse(raw) as MockDB;
  } catch {
    localStorage.setItem(DB_KEY, JSON.stringify(defaultDb));
    return structuredClone(defaultDb);
  }
}

function setDb(db: MockDB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// 统一响应工厂：保持和真实后端相同的数据壳结构。
function ok<T>(data: T, message = 'ok'): ApiResponse<T> {
  return { code: 0, message, data };
}

function fail(code: number, message: string): ApiResponse<null> {
  return { code, message, data: null };
}

// 从请求头提取 Bearer token。
function extractToken(config: AxiosRequestConfig) {
  const headers = config.headers as Record<string, string> | undefined;
  const raw = headers?.Authorization || headers?.authorization || '';
  if (!raw) return '';
  return raw.replace('Bearer ', '');
}

// 鉴权检查：验证 token 是否存在且未过期。
function checkAuth(config: AxiosRequestConfig): { valid: boolean; role?: Role; username?: string } {
  const token = extractToken(config);
  const payload = parseTokenPayload(token);
  if (!payload) return { valid: false };

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) return { valid: false };

  return {
    valid: true,
    role: payload.role,
    username: payload.username
  };
}

// 兼容 query 中布尔值的 string/boolean 两种表现形式。
function toBoolean(value: unknown): boolean | undefined {
  if (value === '' || value === undefined || value === null) return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

// 构造登录响应（包含 token 和 userInfo）。
function buildLoginResponse(user: UserCredential): LoginResponse {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 2 * 60 * 60;

  return {
    token: createDemoToken({
      userId: user.userId,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      iat,
      exp
    }),
    userInfo: {
      userId: user.userId,
      username: user.username,
      displayName: user.displayName,
      role: user.role
    }
  };
}

// ---------------- auth ----------------
function handleLogin(config: AxiosRequestConfig): ApiResponse<LoginResponse | null> {
  const body = (config.data || {}) as { username?: string; password?: string };
  const db = getDb();
  const user = db.users.find((item) => item.username === body.username && item.password === body.password);

  if (!user) {
    return fail(20001, '用户名或密码错误');
  }

  return ok(buildLoginResponse(user), '登录成功');
}

// ---------------- configs ----------------
function handleGetConfigs(config: AxiosRequestConfig): ApiResponse<PageResult<ConfigRecord> | null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');

  const query = (config.params || {}) as ConfigListQuery;
  const db = getDb();

  const keyword = (query.keyword || '').trim().toLowerCase();
  const enabled = toBoolean(query.enabled);

  let list = db.configs;

  if (keyword) {
    list = list.filter(
      (item) => item.name.toLowerCase().includes(keyword) || item.code.toLowerCase().includes(keyword)
    );
  }

  if (query.category) {
    list = list.filter((item) => item.category === query.category);
  }

  if (enabled !== undefined) {
    list = list.filter((item) => item.enabled === enabled);
  }

  const page = Number(query.page) || 1;
  const pageSize = Number(query.pageSize) || 10;
  const start = (page - 1) * pageSize;
  const records = list.slice(start, start + pageSize);

  return ok({
    records,
    total: list.length,
    page,
    pageSize
  });
}

function handleCreateConfig(config: AxiosRequestConfig): ApiResponse<{ id: string } | null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  if (auth.role === 'viewer') return fail(10004, '当前角色无新增权限');

  const body = (config.data || {}) as ConfigForm;

  if (!body.name || !body.code || !body.category || !body.effectiveDate || !body.description) {
    return fail(10001, '参数校验失败');
  }

  const db = getDb();
  const duplicated = db.configs.some((item) => item.code === body.code);
  if (duplicated) {
    return fail(10002, '配置编码重复');
  }

  const id = `cfg_${Date.now()}`;
  db.configs.unshift({
    id,
    name: body.name,
    code: body.code,
    category: body.category,
    enabled: Boolean(body.enabled),
    effectiveDate: body.effectiveDate,
    priority: Number(body.priority) || 10,
    description: body.description,
    updatedAt: nowString(),
    createdBy: auth.username || 'unknown'
  });

  setDb(db);
  return ok({ id }, '创建成功');
}

function handleGetSystemSettings(config: AxiosRequestConfig): ApiResponse<SystemSettings | null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  return ok(getDb().settings.system);
}

function handleUpdateConfig(config: AxiosRequestConfig, id: string): ApiResponse<null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  if (auth.role === 'viewer') return fail(10004, '当前角色无编辑权限');

  const body = (config.data || {}) as {
    name?: string;
    category?: string;
    enabled?: boolean;
    priority?: number;
    description?: string;
  };
  if (!body.name || !body.category || !body.description) {
    return fail(10001, '参数校验失败');
  }

  const db = getDb();
  const target = db.configs.find((item) => item.id === id);
  if (!target) return fail(10003, '数据不存在');

  target.name = body.name;
  target.category = body.category;
  target.enabled = Boolean(body.enabled);
  target.priority = Number(body.priority) || target.priority;
  target.description = body.description;
  target.updatedAt = nowString();

  setDb(db);
  return ok(null, '更新成功');
}

function handleBatchDeleteConfig(config: AxiosRequestConfig): ApiResponse<null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  if (auth.role !== 'admin') return fail(10004, '仅管理员可批量删除');

  const body = (config.data || {}) as { ids?: string[] };
  if (!Array.isArray(body.ids) || body.ids.length === 0) {
    return fail(10001, '参数校验失败');
  }

  const idSet = new Set(body.ids);
  const db = getDb();
  db.configs = db.configs.filter((item) => !idSet.has(item.id));
  setDb(db);

  return ok(null, '批量删除成功');
}

// ---------------- settings ----------------
function handleGetBusinessSettings(config: AxiosRequestConfig): ApiResponse<BusinessSettings | null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  return ok(getDb().settings.business);
}

function handleSaveSettings(config: AxiosRequestConfig): ApiResponse<null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');
  if (auth.role !== 'admin') return fail(10004, '仅管理员可保存配置');

  const body = (config.data || {}) as SaveSettingsPayload;
  if (!body.system || !body.business) {
    return fail(10001, '参数校验失败');
  }

  const db = getDb();
  db.settings.system = body.system;
  db.settings.business = body.business;
  setDb(db);

  return ok(null, '保存成功');
}

// ---------------- profile ----------------
function handleProfile(config: AxiosRequestConfig): ApiResponse<UserInfo | null> {
  const auth = checkAuth(config);
  if (!auth.valid) return fail(401, '登录已过期');

  const db = getDb();
  const user = db.users.find((item) => item.username === auth.username);
  if (!user) return fail(10003, '用户不存在');

  return ok({
    userId: user.userId,
    username: user.username,
    displayName: user.displayName,
    role: user.role
  });
}

// Mock 路由分发器：按 method + url 匹配对应处理函数。
export async function mockRequest(config: AxiosRequestConfig) {
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').replace(/\?.*$/, '');

  let result: ApiResponse<unknown>;

  if (method === 'post' && url === '/auth/login') {
    result = handleLogin(config);
  } else if (method === 'get' && url === '/auth/profile') {
    result = handleProfile(config);
  } else if (method === 'get' && url === '/configs') {
    result = handleGetConfigs(config);
  } else if (method === 'post' && url === '/configs') {
    result = handleCreateConfig(config);
  } else if (method === 'put' && url.startsWith('/configs/')) {
    const id = url.replace('/configs/', '');
    result = handleUpdateConfig(config, id);
  } else if (method === 'delete' && url === '/configs/batch') {
    result = handleBatchDeleteConfig(config);
  } else if (method === 'get' && url === '/settings/system') {
    result = handleGetSystemSettings(config);
  } else if (method === 'get' && url === '/settings/business') {
    result = handleGetBusinessSettings(config);
  } else if (method === 'put' && url === '/settings') {
    result = handleSaveSettings(config);
  } else {
    result = fail(404, `未匹配到 Mock 接口: ${method.toUpperCase()} ${url}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 300));
  return result;
}
