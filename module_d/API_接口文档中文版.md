# Module C / D 后端 REST API 中文接口文档

- **本地基础地址**：`http://localhost:8080`
- **鉴权方式**：所有标记为【需登录】的接口，都必须在请求头中携带：
  ```http
  Authorization: Bearer <登录返回的token>
  ```
- **统一错误响应格式**（`Content-Type: application/problem+json`）：
  ```json
  {
    "type": "http://localhost:8080/problemtype/unauthorized",
    "title": "Unauthorized",
    "status": 401,
    "detail": "具体错误说明",
    "errors": {}
  }
  ```
  - 常见状态码：`400/422` 参数校验失败、`401` 未登录或 Token 无效、`403` 权限不足、`404` 资源不存在、`409` 状态冲突（例如非法的状态切换）。

---

## 一、认证接口（Auth）

### 1. 用户登录（公开）
- **请求**：`POST /auth/login`
- **请求体**：
  ```json
  {
    "username": "bob",
    "password": "bob12345"
  }
  ```
- **成功响应（200）**：
  ```json
  {
    "token": "eyJhbGciOi...",
    "role": "operator"
  }
  ```
  - `role` 取值：`anonymous`（无角色普通用户）、`operator`（操作员）、`admin`（管理员）。
- **测试账号**：
  - `user` / `user12345`（无角色）
  - `bob` / `bob12345`（`operator`）
  - `alice` / `alice12345`（`admin`）

### 2. 分配角色（仅 `admin`，Module D 前端可不用）
- **请求**：`POST /auth/assign-role`
- **请求体**：`{ "username": "user", "role": "operator" }`（`role` 为 `operator` 或 `admin`）
- **成功响应**：`204 No Content`（无响应体）

---

## 二、风机公开查询接口（Turbines）

### 3. 获取所有风机列表（公开）
- **请求**：`GET /turbines`
- **成功响应（200）**：
  ```json
  [
    {
      "id": 1,
      "name": "Turbine A1",
      "location": {
        "lat": 56.4501,
        "lng": 8.3465
      },
      "status": "started"
    }
  ]
  ```
  - `status` 取值：`started`（绿）、`maintenance`（橙）、`shutdown`（灰）。

### 4. 获取单台风机实时状态（公开，用于详情面板 & 每 5 秒轮询）
- **请求**：`GET /turbines/:id/status`
- **成功响应（200）**：
  ```json
  {
    "id": 1,
    "name": "Turbine A1",
    "freshness": "live",
    "lastUpdated": "2025-06-21T10:12:00Z",
    "rpm": {
      "value": 47,
      "freshness": "live",
      "lastUpdated": "2025-06-21T10:12:00Z"
    },
    "powerMw": {
      "value": 1.9,
      "freshness": "live",
      "lastUpdated": "2025-06-21T10:12:00Z"
    },
    "yaw": {
      "value": 270,
      "freshness": "live",
      "lastUpdated": "2025-06-21T10:12:00Z"
    },
    "pitch": {
      "value": 22,
      "freshness": "live",
      "lastUpdated": "2025-06-21T10:12:00Z"
    },
    "temperature": {
      "value": 35.2,
      "freshness": "cached",
      "lastUpdated": "2025-06-21T10:10:00Z"
    },
    "status": {
      "value": "started",
      "freshness": "live",
      "lastUpdated": "2025-06-21T10:12:00Z"
    }
  }
  ```
  - `freshness` 取值：`live`（实时）、`cached`（缓存）、`missing`（缺失，此时 `value` 可能为 `null`，页面需显示警告图标）。
  - **注意**：本接口不返回 `location`（经纬度），经纬度需从 `GET /turbines` 获取。

### 5. 获取风机历史操作记录（公开）
- **请求**：`GET /turbines/:id/actions`
- **成功响应（200）**：
  ```json
  [
    {
      "type": "control",
      "pitch": 15,
      "yaw": 180,
      "timestamp": "2025-06-21T10:15:00Z",
      "user": "bob"
    },
    {
      "type": "shutdown",
      "pitch": null,
      "yaw": null,
      "timestamp": "2025-06-21T10:20:00Z",
      "user": "alice"
    }
  ]
  ```
  - `type` 取值：`control`、`start`、`shutdown`、`maintenance`。

---

## 三、风机控制与日志接口（需登录：`operator` 或 `admin`）

### 6. 控制风机变桨角与偏航角
- **请求**：`POST /turbines/:id/control`
- **请求体**：
  ```json
  {
    "pitch": 15,
    "yaw": 180
  }
  ```
  - 校验范围：`pitch` 为 `-90` 到 `90` 的整数；`yaw` 为 `0` 到 `360` 的整数。
- **成功响应（200）**：`{ "status": "success" }`

### 7. 切换风机运行状态
- **启动风机**：`POST /turbines/:id/start`（仅当前为 `shutdown` 时允许）
- **关闭风机**：`POST /turbines/:id/shutdown`（当前为 `started` 或 `maintenance` 时允许）
- **进入维护**：`POST /turbines/:id/maintenance`（仅当前为 `shutdown` 时允许）
- **成功响应（200）**：`{ "status": "success" }`
- **非法转换**：返回 `409 Conflict`（前端需提前拦截）。

### 8. 获取风机运行日志（支持后端搜索与筛选）
- **请求**：`GET /turbines/:id/logs`
- **Query 查询参数（均可选）**：
  - `levels`：按级别筛选，多个用英文逗号隔开，例如 `levels=info,warning` 或 `levels=error`
  - `message`：按日志正文子串模糊搜索，例如 `message=sensor`
- **完整示例**：`GET /turbines/1/logs?levels=warning,error&message=wind`
- **成功响应（200）**：
  ```json
  {
    "turbineId": 1,
    "entries": [
      {
        "timestamp": "2025-06-21T10:20:00Z",
        "level": "error",
        "message": "Turbine lost satellite fallback connection.\nsecond line of error"
      }
    ]
  }
  ```
  - `level` 取值：`info`、`warning`、`error`；`message` 含 `\n` 换行符，展示时需用 CSS `white-space: pre-wrap;` 保留换行。

---

## 四、告警接口（需登录：`operator` 或 `admin`）

### 9. 获取所有活跃告警
- **请求**：`GET /alerts`
- **成功响应（200）**：
  ```json
  [
    {
      "id": 1,
      "turbineId": 3,
      "type": "HighRPM",
      "status": "firing",
      "acknowledged": "unacknowledged",
      "timestamp": "2025-06-21T10:25:00Z"
    }
  ]
  ```
  - `status`：`firing`（触发中） / `resolved`（已恢复）
  - `acknowledged`：`acknowledged`（已确认） / `unacknowledged`（未确认）
  - **注意**：只返回 `turbineId`，页面展示风机名时需结合 `GET /turbines` 列表匹配 `name`。

### 10. 确认告警
- **请求**：`POST /alerts/:id/ack`
- **成功响应（200）**：`{ "status": "acknowledged" }`