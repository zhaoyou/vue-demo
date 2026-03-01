# 后端接口规范（建议版）

Base URL: `/api`

## 1. 通用规范

- 所有登录后的接口都要求请求头：`Authorization: Bearer <token>`
- token 载荷建议包含 `role` 字段，用于前端菜单和路由权限控制
- 统一响应结构：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

- `code = 0` 表示成功，非 0 表示业务失败
- HTTP 状态码建议：
  - `200`：请求成功（包括业务失败，通过 `code` 区分）
  - `401`：未登录或 token 失效
  - `403`：无权限
  - `500`：服务器错误

## 2. 登录

### POST `/auth/login`

请求体：

```json
{
  "username": "admin",
  "password": "123456"
}
```

成功 `data`：

```json
{
  "token": "jwt-token-string",
  "userInfo": {
    "userId": "u1001",
    "username": "admin",
    "displayName": "管理员",
    "role": "admin"
  }
}
```

## 3. 配置录入（A 页）

### POST `/configs`

请求体：

```json
{
  "name": "订单开关",
  "code": "CFG_ORDER_SWITCH",
  "category": "business",
  "enabled": true,
  "effectiveDate": "2026-03-01",
  "priority": 10,
  "description": "控制订单功能开关"
}
```

成功 `data`：

```json
{
  "id": "cfg_1001"
}
```

## 4. 配置列表（B 页）

### GET `/configs`

Query 参数：

- `keyword` string 可选
- `category` string 可选
- `enabled` boolean 可选
- `page` number 必填
- `pageSize` number 必填

成功 `data`：

```json
{
  "records": [
    {
      "id": "cfg_1001",
      "name": "订单开关",
      "code": "CFG_ORDER_SWITCH",
      "category": "business",
      "enabled": true,
      "effectiveDate": "2026-03-01",
      "priority": 10,
      "description": "控制订单功能开关",
      "updatedAt": "2026-03-01 10:00:00",
      "createdBy": "admin"
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 10
}
```

### PUT `/configs/{id}`

用于 B 页行内编辑保存。

请求体：

```json
{
  "id": "cfg_1001",
  "name": "订单开关(新)",
  "category": "business",
  "enabled": true,
  "priority": 11,
  "description": "控制订单功能开关(新)"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "更新成功",
  "data": null
}
```

### DELETE `/configs/batch`

用于 B 页批量删除（建议仅管理员角色）。

请求体：

```json
{
  "ids": ["cfg_1001", "cfg_1002"]
}
```

成功响应：

```json
{
  "code": 0,
  "message": "批量删除成功",
  "data": null
}
```

## 5. 配置中心（C 页）

### GET `/settings/system`

成功 `data`：

```json
{
  "appName": "后台管理系统",
  "logLevel": "info",
  "sessionTimeoutMinutes": 30
}
```

### GET `/settings/business`

成功 `data`：

```json
{
  "approvalRequired": true,
  "defaultOwner": "zhangsan",
  "maxBatchSize": 100
}
```

### PUT `/settings`

请求体：

```json
{
  "system": {
    "appName": "后台管理系统",
    "logLevel": "info",
    "sessionTimeoutMinutes": 30
  },
  "business": {
    "approvalRequired": true,
    "defaultOwner": "zhangsan",
    "maxBatchSize": 100
  }
}
```

成功响应：

```json
{
  "code": 0,
  "message": "保存成功",
  "data": null
}
```

## 6. 业务错误码建议

- `10001`：参数校验失败
- `10002`：配置编码重复
- `10003`：数据不存在
- `10004`：无操作权限
- `20001`：用户名或密码错误
- `20002`：token 已过期
- `20003`：token 无效
