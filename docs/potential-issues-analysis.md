# 潜在问题分析

## 发现的问题

### 1. ⚠️ Overlay 清理函数可能不执行

**位置**: `components/overlays/Overlay.tsx` 第 34-60 行

**问题**:
```typescript
useLayoutEffect(() => {
  if (isOpen && preventScroll) {
    // 锁定滚动...
    return () => {
      // 清理函数
    };
  }
}, [isOpen, preventScroll]);
```

**风险**: 
- 如果 `preventScroll` 从 `true` 变为 `false`，但 `isOpen` 仍为 `true`，清理函数不会执行
- 如果组件卸载时 `isOpen && preventScroll` 为 `false`，样式不会被清理
- 可能导致 body 样式残留，页面无法滚动

**建议修复**:
```typescript
useLayoutEffect(() => {
  if (isOpen && preventScroll) {
    // 锁定滚动...
  }
  
  // 清理函数应该始终存在
  return () => {
    if (isOpen && preventScroll) {
      // 恢复滚动...
    }
  };
}, [isOpen, preventScroll]);
```

### 2. ⚠️ 窗口大小变化时的状态不同步

**位置**: 
- `components/Sidebar.tsx` - `isMobile` 状态
- `components/LayoutContent.tsx` - `isMobileHeader` 状态
- `components/ResponsiveHeader.tsx` - `isMobile` 状态

**问题**:
- 三个组件各自维护移动端检测状态，可能不同步
- 如果用户在移动端打开菜单（`isCollapsed=false`, `isMobile=true`），然后调整窗口到桌面端：
  - `isMobile` 变为 `false`，Overlay 消失
  - 但 `isCollapsed` 可能仍为 `false`
  - body 可能仍然被锁定（如果 Overlay 的清理函数没有正确执行）

**建议修复**:
- 统一移动端检测逻辑，使用共享的 hook 或 context
- 在窗口大小变化时，如果从移动端变为桌面端，确保关闭菜单并清理样式

### 3. ⚠️ LayoutContent 的 useEffect 可能覆盖 Overlay 的样式

**位置**: `components/LayoutContent.tsx` 第 58-91 行

**问题**:
```typescript
const isBodyLocked = document.body.style.position === "fixed";

if (!shouldLockScroll && !isBodyLocked) {
  // 清除样式...
}
```

**风险**:
- 如果 Overlay 的 `useLayoutEffect` 和 LayoutContent 的 `useEffect` 执行时机有问题
- 或者 body 的 position 被其他代码修改
- LayoutContent 可能会错误地清除 Overlay 设置的样式

**当前保护**: 检查 `isBodyLocked` 可以防止这个问题，但不够可靠

### 4. ⚠️ 多个 Overlay 同时打开时的冲突

**位置**: `components/overlays/Overlay.tsx`

**问题**:
- 如果有多个 Overlay 同时打开（虽然不太可能）
- 每个 Overlay 都会尝试锁定/解锁 body 滚动
- 可能导致样式冲突或滚动位置丢失

**当前状态**: 项目中只有一个 Overlay 用于移动端菜单，风险较低

### 5. ⚠️ Overlay 关闭时滚动位置恢复可能失败

**位置**: `components/overlays/Overlay.tsx` 第 57 行

**问题**:
```typescript
window.scrollTo(0, scrollPositionRef.current);
```

**风险**:
- 如果页面在 Overlay 打开期间被其他代码滚动
- 或者 LayoutContent 的 useEffect 同时运行
- 滚动位置恢复可能不准确

### 6. ⚠️ 服务端渲染时的状态不一致

**位置**: `components/Sidebar.tsx` 第 47-50 行

**问题**:
```typescript
const [isMobile, setIsMobile] = useState(() => {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 1024;
});
```

**风险**:
- 服务端渲染时 `isMobile` 为 `false`
- 客户端 hydration 时可能为 `true`（如果实际是移动端）
- 可能导致 hydration 不匹配

**当前保护**: 使用 `typeof window !== "undefined"` 检查，但初始值可能不准确

## 建议的修复优先级

### 高优先级
1. **修复 Overlay 的清理函数** - 确保样式总是被清理
2. **统一移动端检测** - 避免状态不同步

### 中优先级
3. **窗口大小变化时的处理** - 确保状态同步和样式清理
4. **改进 LayoutContent 的检测逻辑** - 更可靠地检测 body 锁定状态

### 低优先级
5. **多个 Overlay 的处理** - 当前风险较低
6. **滚动位置恢复** - 当前实现基本可用

## 推荐的修复方案

### 方案 1: 修复 Overlay 清理函数

```typescript
useLayoutEffect(() => {
  if (isOpen && preventScroll) {
    scrollPositionRef.current =
      window.pageYOffset || document.documentElement.scrollTop;
    
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollPositionRef.current}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }
  
  // 清理函数始终存在
  return () => {
    // 只有在之前锁定了的情况下才清理
    if (document.body.style.position === "fixed") {
      const savedTop = document.body.style.top;
      const scrollPosition = savedTop 
        ? -parseInt(savedTop.replace("px", ""))
        : scrollPositionRef.current;
      
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      
      window.scrollTo(0, scrollPosition);
    }
  };
}, [isOpen, preventScroll]);
```

### 方案 2: 添加窗口大小变化处理

在 Sidebar 组件中，当窗口大小变化且从移动端变为桌面端时，自动关闭菜单：

```typescript
useEffect(() => {
  const handleResize = () => {
    const wasMobile = isMobile;
    const nowMobile = window.innerWidth < 1024;
    setIsMobile(nowMobile);
    
    // 如果从移动端变为桌面端，且菜单是打开的，关闭菜单
    if (wasMobile && !nowMobile && !isCollapsed) {
      toggleSidebar();
    }
  };
  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, [isMobile, isCollapsed, toggleSidebar]);
```
