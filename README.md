# Vue3 后台管理 Demo（学习/部门实践模板）

基于 `Vite3 + Vue3.5 + Element Plus + Pinia + Axios + TypeScript`。

## 启动

```bash
npm install
npm run dev
```

## 架构说明

```text
src
├── api                # 业务接口
├── components/common  # 通用组件
├── composables        # 组合式逻辑复用
├── constants          # 常量
├── layout             # 页面布局
├── router             # 路由与鉴权守卫
├── stores             # Pinia 状态
├── styles             # 全局样式
├── types              # TS 类型
├── utils              # 工具函数
└── views              # 页面（登录 + A/B/C）
```

## 已实现关键点

- 登录页 + token 存储 + 路由鉴权守卫
- 基于 token 解析的角色权限控制（菜单可见性 + 路由可访问性）
- 主布局 `header + left menu + content`
- 右上角实时时间 + 当前登录用户
- A 页：表单录入（校验、重置、提交）
- B 页：筛选 + 列表 + 分页
- B 页增强：行内编辑 + 批量删除（管理员）
- C 页：双 tab 配置读取与保存
- Axios 封装：请求拦截（token）、响应拦截（业务码/网络错误/401）
- 本地 Mock 后端：支持登录、列表查询、表单新增、配置读取和保存
- API 规范文档：`docs/api-spec.md`

## 环境变量

- 开发环境：`.env.development`
- 生产环境：`.env.production`

默认开发接口地址：`http://localhost:8080/api`
默认开发开启 Mock：`VITE_ENABLE_MOCK=true`

## 演示账号（Mock 模式）

- `admin / 123456`：可访问 A、B、C
- `editor / 123456`：可访问 A、B
- `viewer / 123456`：可访问 B

## 角色权限示例

- 页面 A：`admin`, `editor`
- 页面 B：`admin`, `editor`, `viewer`
- 页面 C：`admin`

## 后端联调

请按 [docs/api-spec.md](./docs/api-spec.md) 提供接口。
