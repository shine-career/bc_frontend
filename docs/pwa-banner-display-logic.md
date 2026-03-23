# PWA 安装横幅显示逻辑说明

## 当前显示逻辑（修复后）

### 显示条件（`shouldShow`）

横幅会在以下**所有条件都满足**时显示：

1. ✅ **`isInstalled === false`** - 未安装 PWA（最高优先级）
2. ✅ **`pathname !== "/install-app"`** - 不在安装说明页面
3. ✅ **`isDismissed === false`** - 用户在当前会话中未手动关闭横幅

### 不显示的情况

横幅在以下**任一条件满足**时不显示：

1. ❌ **`isInstalled === true`** - 已安装 PWA（最高优先级，永久不显示）
2. ❌ **`pathname === "/install-app"`** - 在安装说明页面
3. ❌ **`isDismissed === true`** - 用户在当前会话中手动关闭了横幅（刷新页面后会重新显示）

### 重要说明

**「已安装」判定与持久化：**
- **`isInstalled`** = 当前以 PWA 窗口运行（standalone）**或** `localStorage` 中已记录用户曾完成安装
- 用户完成安装时（`appinstalled` 事件或点击安装并接受）：写入 `localStorage` 键 `pwa_installed`
- 即使用户仍在**浏览器标签页**访问（未从桌面图标打开），只要曾安装过，也会隐藏横幅
- **未安装则显示，已安装则不显示**，避免安装到桌面后仍反复出现横幅

**用户手动关闭的行为：**
- 点击 "X" 按钮后，横幅在当前页面生命周期内不显示
- **不持久化**：仅用组件内 `useState`，不写入 `sessionStorage` / `localStorage`
- **刷新页面会重新挂载组件，状态重置，横幅会重新显示**
- 只有用户确定安装后（`isInstalled === true`，含 localStorage 持久化），横幅才会永久不显示

**为何不用 sessionStorage：** `sessionStorage` 在同标签页内**刷新时不会清空**，只有关闭标签/窗口才清空，会导致「刷新不显示、关浏览器才显示」；改为纯内存状态后，刷新即恢复显示。

### 重要变化

**修复前的问题：**
- 横幅要求 `isInstallable === true` 或 `forceShow === true` 才显示
- 如果浏览器不支持 `beforeinstallprompt` 事件，`isInstallable` 会一直是 `false`
- 导致即使未安装，横幅也不会显示

**修复后的逻辑：**
- ✅ **移除了 `isInstallable` 和 `forceShow` 的限制**
- ✅ 只要未安装且满足其他条件，就会显示横幅
- ✅ 即使浏览器不支持自动安装提示，也会显示横幅引导用户到安装说明页面

## 状态检测逻辑（`usePWAInstall`）

### `isInstalled` 检测方法

**综合判定**：`isInstalled = 当前以 PWA 运行（standalone） OR localStorage 已记录曾安装`

1. **运行时检测**（当前是否从桌面图标 / PWA 窗口打开）
   - `display-mode`: `standalone` / `fullscreen` / `minimal-ui`
   - iOS: `navigator.standalone === true`
   - Android: `document.referrer.includes("android-app://")`
   - 其他：`location.protocol === "app:"` 等

2. **持久化标记**（`localStorage` 键 `pwa_installed`）
   - 在 `appinstalled` 事件或用户接受安装时写入
   - 在以 PWA 窗口打开时同样写入，便于之后在浏览器访问时隐藏横幅
   - **用户删除 PWA 后需重新显示**：当在**浏览器标签页**收到 `beforeinstallprompt` 时，视为「可安装」（含刚卸载后再次访问），清除 `pwa_installed` 并更新状态，横幅会再次显示。iOS 无 `beforeinstallprompt`，删除后仍依赖清理站点数据等方式才会再显示。

### `isInstallable` 检测

- 只有当浏览器触发 `beforeinstallprompt` 事件时，`isInstallable` 才会变为 `true`
- 此状态**不再影响横幅显示**，只用于决定点击 "Accept" 按钮时的行为

## 点击行为

### 点击横幅 "Accept" 按钮

- **统一跳转到 `/install-app` 页面**，在该页面的安装按钮上再处理「系统安装对话框」或「手动安装说明」。

### 点击 "X" 按钮

- 设置 `isDismissed = true`
- 横幅隐藏，直到页面刷新

## 调试方法

### 在浏览器控制台检查状态

```javascript
// 检查是否已安装
const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
const isIOSStandalone = window.navigator.standalone === true;
const isAndroidApp = document.referrer.includes("android-app://");
console.log("PWA 状态:", { isStandalone, isIOSStandalone, isAndroidApp });

// 检查是否可安装（需要等待 beforeinstallprompt 事件）
window.addEventListener("beforeinstallprompt", (e) => {
  console.log("浏览器支持安装提示");
});
```

### 检查组件状态

在 `PWAInstallBanner.tsx` 中添加临时调试代码：

```typescript
useEffect(() => {
  console.log("PWA 横幅状态:", {
    isInstalled,
    isInstallable,
    isDismissed,
    pathname,
    shouldShow,
  });
}, [isInstalled, isInstallable, isDismissed, pathname, shouldShow]);
```

## 常见问题排查

### 1. 横幅不显示

检查清单：
- [ ] `isInstalled` 是否为 `false`？（可能误判为已安装）
- [ ] `pathname` 是否为 `/install-app`？
- [ ] `isDismissed` 是否为 `true`？（刷新页面重置）
- [ ] 组件是否被正确渲染？（检查 `LayoutContent.tsx`）

### 2. 已安装但仍显示横幅

检查清单：
- [ ] 安装完成后是否触发了 `appinstalled` 或 `installPWA` 的 accept 分支？（会写入 `localStorage`）
- [ ] `localStorage` 中是否存在 `pwa_installed === "true"`？
- [ ] 是否在无痕/隐私模式或清除过站点数据？（会清掉 `pwa_installed`）
- [ ] PWA 检测逻辑是否正常工作？浏览器是否支持 `display-mode` 媒体查询？

### 3. 横幅显示但点击无反应

检查清单：
- [ ] `installPWA` 函数是否正常？
- [ ] 浏览器控制台是否有错误？
- [ ] 是否跳转到 `/install-app` 页面？

## 文件位置

- **横幅组件**: `components/PWAInstallBanner.tsx`
- **安装 Hook**: `hooks/usePWAInstall.ts`
- **布局组件**: `components/LayoutContent.tsx` (第 164 行)
