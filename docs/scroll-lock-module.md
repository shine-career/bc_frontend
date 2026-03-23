# 滚动锁定模块化设计文档

## 概述

将分散的滚动锁定逻辑统一管理，避免多个组件各自实现导致的冲突和不一致问题。

## 模块结构

### 1. `hooks/useScrollLock.ts` - 统一的滚动锁定 Hook

**职责**: 集中管理所有滚动锁定逻辑

**功能**:
- 锁定/解锁 body 和 documentElement 的滚动
- 保存和恢复滚动位置
- 使用 `position: fixed` 方法（移动端兼容性更好）
- 自动处理清理，避免样式残留
- 支持 `useLayoutEffect` 模式（用于需要优先执行的场景）

**使用方式**:
```typescript
useScrollLock({
  isLocked: boolean,      // 是否锁定
  isMobile?: boolean,     // 是否在移动端
  useLayout?: boolean,    // 是否使用 useLayoutEffect
});
```

**特点**:
- ✅ 统一的实现逻辑，避免重复代码
- ✅ 可靠的清理机制，确保样式总是被恢复
- ✅ 支持移动端特殊处理
- ✅ 支持同步执行（useLayoutEffect）和异步执行（useEffect）

### 2. `hooks/useMobileDetection.ts` - 统一的移动端检测 Hook

**职责**: 统一管理移动端检测逻辑，避免多个组件各自维护状态

**功能**:
- 统一的移动端检测（断点：1024px）
- 自动响应窗口大小变化
- 支持回调函数（用于处理状态变化）

**使用方式**:
```typescript
// 基础用法
const isMobile = useMobileDetection();

// 带回调
const isMobile = useMobileDetectionWithCallback((isMobile) => {
  // 处理移动端状态变化
});
```

**特点**:
- ✅ 单一数据源，避免状态不同步
- ✅ 自动响应窗口大小变化
- ✅ 支持状态变化回调

## 使用场景

### 场景 1: Overlay 组件（移动端菜单遮罩层）

**文件**: `components/overlays/Overlay.tsx`

**实现**:
```typescript
const isMobile = useMobileDetection();

useScrollLock({
  isLocked: isOpen && preventScroll,
  isMobile,
  useLayout: true, // 使用 useLayoutEffect 确保优先执行
});
```

**原因**: 
- 移动端菜单打开时需要锁定背景滚动
- 需要优先执行，避免被其他组件覆盖

### 场景 2: OverlayProvider（其他 Overlay）

**文件**: `context/OverlayProvider.tsx`

**实现**:
```typescript
const isHashHover = overlayState.type === "hash-hover";
const shouldLockScroll = overlayState.isOpen && !isHashHover;

useScrollLock({
  isLocked: shouldLockScroll,
  useLayout: false, // 不需要优先执行
});
```

**原因**:
- 通知面板、个人资料等 overlay 需要锁定滚动
- hash-hover 不需要锁定滚动（允许主页面滚动）

### 场景 3: LayoutContent（主内容区域管理）

**文件**: `components/LayoutContent.tsx`

**实现**:
```typescript
const isMobile = useMobileDetection();

useEffect(() => {
  // 只管理主内容区域的样式
  // 不直接管理 body 滚动锁定（由 useScrollLock 统一管理）
  const isMobileSidebarOpen = isMobile && !isCollapsed;
  const isBodyLocked = document.body.style.position === "fixed";
  
  // 只有在移动端菜单未打开且 body 未被锁定时，才清理样式
  if (!isMobileSidebarOpen && !isBodyLocked) {
    // 清理可能残留的样式
  }
}, [isCollapsed, isMobile]);
```

**原因**:
- 只负责清理主内容区域的样式
- 不直接管理 body 滚动锁定，避免与 useScrollLock 冲突
- 检查 body 是否被锁定，避免误清理

### 场景 4: Sidebar（移动端菜单）

**文件**: `components/Sidebar.tsx`

**实现**:
```typescript
const isMobile = useMobileDetectionWithCallback((nowMobile) => {
  // 从移动端变为桌面端时，自动关闭菜单
  if (!nowMobile && !isCollapsed) {
    toggleSidebar();
  }
});
```

**原因**:
- 使用统一的移动端检测
- 窗口大小变化时自动处理菜单状态
- 防止窗口大小变化时 body 仍然被锁定

## 优势

### 1. 集中管理
- ✅ 所有滚动锁定逻辑在一个地方
- ✅ 修改时只需要更新一个文件
- ✅ 避免多个组件实现不一致

### 2. 避免冲突
- ✅ 统一的清理机制
- ✅ 检查 body 锁定状态，避免误清理
- ✅ 支持优先级（useLayoutEffect）

### 3. 易于维护
- ✅ 清晰的职责划分
- ✅ 统一的移动端检测
- ✅ 完善的文档和注释

### 4. 可靠性
- ✅ 自动清理，避免样式残留
- ✅ 可靠的滚动位置恢复
- ✅ 移动端兼容性更好

## 迁移指南

### 从旧代码迁移

**旧代码**（分散在各处）:
```typescript
// 在 Overlay.tsx
useLayoutEffect(() => {
  if (isOpen) {
    document.body.style.overflow = "hidden";
    // ...
  }
}, [isOpen]);

// 在 OverlayProvider.tsx
useEffect(() => {
  if (overlayState.isOpen) {
    document.body.style.overflow = "hidden";
    // ...
  }
}, [overlayState.isOpen]);

// 在 Sidebar.tsx
const [isMobile, setIsMobile] = useState(() => {
  return window.innerWidth < 1024;
});
```

**新代码**（统一管理）:
```typescript
// 使用统一的 hook
const isMobile = useMobileDetection();
useScrollLock({ isLocked: isOpen, isMobile, useLayout: true });
```

## 注意事项

1. **执行顺序**: 
   - 使用 `useLayout: true` 的组件会优先执行
   - 其他组件应该检查 body 是否已被锁定

2. **清理机制**:
   - useScrollLock 会自动清理
   - 其他组件不应该直接修改 body 样式

3. **移动端检测**:
   - 统一使用 `useMobileDetection`
   - 避免多个组件各自维护状态

4. **测试场景**:
   - 移动端菜单打开/关闭
   - 窗口大小变化
   - 多个 overlay 同时打开
   - 页面刷新时的状态恢复
