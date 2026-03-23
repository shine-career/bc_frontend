# 模拟登录功能使用说明

## 概述

为了方便前端开发和测试，项目添加了模拟登录功能。这个功能可以在不连接后端 API 的情况下，模拟一个已登录的用户状态。

## 功能特点

- ✅ 无需后端 API 支持
- ✅ 快速测试登录状态
- ✅ 仅在生产环境禁用，开发环境可用
- ✅ 设置完整的测试用户信息

## 测试账号信息

模拟登录会自动设置以下测试账号：

- **用户 ID**: `test_user_123`
- **邮箱**: `test@example.com`
- **用户名**: `testuser`
- **昵称**: `测试用户`
- **邮箱验证状态**: ✅ 已验证
- **密码状态**: ✅ 已设置密码
- **登录方式**: 邮箱登录

## 使用方法

### 方法 1: 浏览器控制台（推荐）

1. 打开浏览器开发者工具（F12）
2. 切换到 Console（控制台）标签
3. 输入以下命令并回车：

```javascript
window.mockLogin()
```

4. 控制台会显示登录成功的提示信息

### 方法 2: 代码中使用

在组件或工具文件中导入并使用：

```typescript
import { mockLogin } from '@/lib/mockAuth';

// 在需要的地方调用
mockLogin();
```

## 自动提示

在开发环境中，应用启动时会在控制台自动显示使用提示：

```
💡 开发提示
在控制台输入 window.mockLogin() 可以模拟登录测试账号
测试账号信息：
📧 Email: test@example.com
👤 Username: testuser
```

## 实现细节

### 文件位置

- **Redux Action**: `store/slices/authSlice.ts` - `mockLogin` action
- **工具函数**: `lib/mockAuth.ts` - `mockLogin()` 函数
- **初始化**: `components/AuthInitializer.tsx` - 自动加载和提示

### 状态更新

模拟登录会更新以下 Redux 状态：

- `auth.user` - 测试用户信息
- `auth.token` - 模拟的认证 token
- `auth.isAuthenticated` - 设置为 `true`
- `auth.loginStatus` - 设置为 `"succeeded"`

### 存储

- Token 会保存到 `localStorage` 的 `auth_token` 键
- Token 会设置到 API Service 的默认请求头中

## 安全说明

⚠️ **重要**: 此功能仅在开发环境中可用。在生产环境构建中，`mockLogin` 函数会被禁用，调用时会显示警告信息。

## 退出登录

要退出模拟登录状态，可以使用正常的退出登录功能，或者：

```javascript
// 在控制台中清除状态
localStorage.removeItem('auth_token');
location.reload();
```

## 注意事项

1. 模拟登录不会调用任何后端 API
2. 某些需要真实后端数据的功能可能无法正常工作
3. 刷新页面后，如果 token 存在，应用会尝试从后端获取用户信息（可能会失败）
4. 建议在测试完成后退出登录，避免影响其他功能测试

## 故障排除

### 问题：控制台提示 `window.mockLogin is not a function`

**解决方案**：
- 确保在开发环境中运行（`NODE_ENV !== 'production'`）
- 刷新页面重新加载应用
- 检查浏览器控制台是否有错误信息

### 问题：登录后状态没有更新

**解决方案**：
- 检查 Redux DevTools 查看状态是否正确更新
- 确认 `AuthInitializer` 组件已正确加载
- 检查是否有其他代码清除了认证状态

### 问题：某些功能仍然显示未登录

**解决方案**：
- 某些组件可能直接从 localStorage 读取状态，需要刷新页面
- 检查组件是否正确使用 Redux store 中的认证状态
