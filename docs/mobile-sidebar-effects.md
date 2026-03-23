# 移动端菜单栏打开时影响的元素分析

## 触发条件
当移动端（屏幕宽度 < 1024px）菜单栏打开时，`isCollapsed = false`

## 影响的元素

### 1. **Sidebar 元素本身** (`<aside>`)

**位置**: `components/Sidebar.tsx` 第 104-182 行

**样式变化**:
- 添加 `.open` 类（移除 `.close` 类）
- 在移动端显示：`display: block !important`（CSS 第 1050 行）
- 定位：`position: fixed`
- 位置：`left: 0`
- 层级：`z-index: 50`（CSS 第 1054 行）
- 宽度：`width: 15.5rem`（248px）
- 高度：`h-[calc(100dvh-9.9375rem)]`（移动端）或 `h-[calc(100dvh-3.5rem)]`（桌面端）
- 顶部位置：`top-[6.25rem]`（移动端）或 `lg:top-[3.5rem]`（桌面端）

**CSS 类**:
```css
.sidebar.open {
  width: 15.5rem;
  min-width: 15.5rem;
  opacity: 1;
}

@media (max-width: 1024px) {
  .sidebar.open {
    display: block !important;
    position: fixed;
    left: 0;
    z-index: 50;
    width: 15.5rem;
    min-width: 15.5rem;
  }
}
```

### 2. **Overlay 遮罩层** (`<Overlay>`)

**位置**: `components/Sidebar.tsx` 第 183-195 行

**属性**:
- `isOpen={!isCollapsed}` - 当菜单打开时显示
- `preventScroll={true}` - 阻止背景滚动
- `zIndex={9}` - 层级低于 Sidebar
- `className="lg:hidden fixed left-0 right-0 z-[9]"` - 仅在移动端显示
- `backdropClassName="h-[calc(100dvh-7.1rem)] bg-[var(--mirage-73)] backdrop-blur-[0.1875rem]"` - 半透明遮罩

**功能**:
- 点击遮罩层关闭菜单
- 按 ESC 键关闭菜单
- **阻止背景滚动**（通过 Overlay 组件实现）

### 3. **Body 元素** (`document.body`)

**位置**: `components/overlays/Overlay.tsx` 第 32-59 行

**样式变化**（当 Overlay 打开时）:
```javascript
document.body.style.position = "fixed";
document.body.style.top = `-${scrollPosition}px`;  // 保存当前滚动位置
document.body.style.width = "100%";
document.body.style.overflow = "hidden";
```

**目的**: 锁定页面滚动，防止背景内容滚动

### 4. **DocumentElement 元素** (`document.documentElement`)

**位置**: `components/overlays/Overlay.tsx` 第 45 行

**样式变化**:
```javascript
document.documentElement.style.overflow = "hidden";
```

**目的**: 在移动端（特别是 iOS Safari）更好地阻止滚动

### 5. **主内容区域** (`.main-content`)

**位置**: `components/LayoutContent.tsx` 第 124-135 行

**影响**:
- 被 Overlay 遮罩层覆盖（z-index: 9）
- 被 Sidebar 覆盖（z-index: 50）
- 由于 body 被锁定，无法滚动

**样式**:
- 没有固定高度（已移除）
- 没有 `overflow-y: auto`（已移除）
- 使用浏览器主滚动条

### 6. **LayoutContent 的 useEffect**

**位置**: `components/LayoutContent.tsx` 第 56-74 行

**行为**:
- 当 `isCollapsed` 或 `isMobileHeader` 变化时触发
- 尝试清除 `.main-content` 的样式（但可能被 Overlay 覆盖）
- 移除 `sidebar-scrolling` 类
- 清除 body 和 documentElement 的 overflow 样式（但可能被 Overlay 覆盖）

**潜在问题**: 这个 useEffect 可能与 Overlay 的滚动锁定逻辑冲突

## 滚动锁定机制

### Overlay 组件的滚动锁定（当前实现）

```javascript
// 打开时
scrollPositionRef.current = window.pageYOffset || document.documentElement.scrollTop;
document.body.style.position = "fixed";
document.body.style.top = `-${scrollPositionRef.current}px`;
document.body.style.width = "100%";
document.body.style.overflow = "hidden";
document.documentElement.style.overflow = "hidden";

// 关闭时
document.body.style.position = "";
document.body.style.top = "";
document.body.style.width = "";
document.body.style.overflow = "";
document.documentElement.style.overflow = "";
window.scrollTo(0, scrollPositionRef.current);
```

## 已修复的问题

### ✅ LayoutContent 与 Overlay 的冲突（已修复）

**问题**: LayoutContent 的 useEffect 在 `isCollapsed` 变化时会清除 body 样式，与 Overlay 的滚动锁定冲突。

**解决方案**: 修改了 `LayoutContent.tsx`，在移动端菜单打开时不清除 body 样式：

```javascript
// 检查移动端菜单是否打开
const isMobileSidebarOpen = isMobileHeader && !isCollapsed;

// 只有在移动端菜单未打开时才清除 body 样式
if (!isMobileSidebarOpen) {
  document.body.style.overflow = "";
  document.documentElement.style.overflow = "";
}
```

这样确保了：
- 当移动端菜单打开时，Overlay 组件可以正确锁定滚动
- 当菜单关闭时，LayoutContent 可以恢复正常的滚动行为
- 避免了两个组件之间的样式冲突

## 元素影响总结

### 当移动端菜单打开时（`isCollapsed = false` 且 `isMobileHeader = true`）：

1. **Sidebar**: 显示，`z-index: 50`，`position: fixed`
2. **Overlay**: 显示遮罩层，`z-index: 9`，锁定 body 滚动
3. **Body**: `position: fixed`，`overflow: hidden`，保存滚动位置
4. **DocumentElement**: `overflow: hidden`
5. **Main Content**: 被遮罩层覆盖，无法滚动

### 当移动端菜单关闭时：

1. **Sidebar**: 隐藏（`display: none`）
2. **Overlay**: 隐藏
3. **Body**: 恢复样式，恢复滚动位置
4. **DocumentElement**: 恢复样式
5. **Main Content**: 恢复正常，可以使用浏览器滚动条
