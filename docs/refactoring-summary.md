# 滚动锁定模块化重构总结

## 重构目标

将分散在各处的滚动锁定逻辑统一管理，避免冲突和不一致问题。

## 创建的新模块

### 1. `hooks/useScrollLock.ts`
**统一的滚动锁定管理 Hook**

**核心功能**:
- 锁定/解锁 body 和 documentElement 的滚动
- 保存和恢复滚动位置
- 使用 `position: fixed` 方法（移动端兼容性更好）
- 自动清理，避免样式残留
- 支持 `useLayoutEffect` 模式（优先执行）

**解决的问题**:
- ✅ 避免多个组件各自实现滚动锁定
- ✅ 统一的清理机制，确保样式总是被恢复
- ✅ 可靠的滚动位置恢复

### 2. `hooks/useMobileDetection.ts`
**统一的移动端检测 Hook**

**核心功能**:
- 统一的移动端检测（断点：1024px）
- 自动响应窗口大小变化
- 支持回调函数（处理状态变化）

**解决的问题**:
- ✅ 避免多个组件各自维护移动端状态
- ✅ 状态同步，避免不一致
- ✅ 自动处理窗口大小变化

## 重构的文件

### 1. `components/overlays/Overlay.tsx`
**之前**: 自己实现滚动锁定逻辑（50+ 行代码）
**现在**: 使用 `useScrollLock` hook（3 行代码）

**改进**:
- ✅ 代码更简洁
- ✅ 逻辑更可靠
- ✅ 使用统一的移动端检测

### 2. `context/OverlayProvider.tsx`
**之前**: 简单的 `overflow: hidden` 实现
**现在**: 使用 `useScrollLock` hook

**改进**:
- ✅ 使用更可靠的 `position: fixed` 方法
- ✅ 自动保存和恢复滚动位置
- ✅ 更好的移动端兼容性

### 3. `components/LayoutContent.tsx`
**之前**: 直接操作 body 样式，可能与 Overlay 冲突
**现在**: 只管理主内容区域，检查 body 锁定状态

**改进**:
- ✅ 不直接管理 body 滚动锁定
- ✅ 检查 body 是否被锁定，避免误清理
- ✅ 使用统一的移动端检测

### 4. `components/Sidebar.tsx`
**之前**: 自己维护 `isMobile` 状态
**现在**: 使用 `useMobileDetectionWithCallback`

**改进**:
- ✅ 使用统一的移动端检测
- ✅ 窗口大小变化时自动处理菜单状态
- ✅ 防止窗口大小变化时 body 仍然被锁定

## 架构优势

### 1. 单一职责
- `useScrollLock`: 只负责滚动锁定
- `useMobileDetection`: 只负责移动端检测
- 各组件: 只负责自己的业务逻辑

### 2. 集中管理
- 所有滚动锁定逻辑在一个地方
- 修改时只需要更新一个文件
- 避免多个组件实现不一致

### 3. 避免冲突
- 统一的清理机制
- 检查 body 锁定状态，避免误清理
- 支持优先级（useLayoutEffect）

### 4. 易于维护
- 清晰的职责划分
- 完善的文档和注释
- 统一的移动端检测

## 使用示例

### 基础用法
```typescript
import { useScrollLock } from "@/hooks/useScrollLock";
import { useMobileDetection } from "@/hooks/useMobileDetection";

const MyComponent = () => {
  const isMobile = useMobileDetection();
  const [isOpen, setIsOpen] = useState(false);
  
  // 锁定滚动
  useScrollLock({
    isLocked: isOpen,
    isMobile,
    useLayout: true, // 如果需要优先执行
  });
  
  return <div>...</div>;
};
```

### 带回调的移动端检测
```typescript
import { useMobileDetectionWithCallback } from "@/hooks/useMobileDetection";

const MyComponent = () => {
  const isMobile = useMobileDetectionWithCallback((nowMobile) => {
    // 处理移动端状态变化
    if (!nowMobile && isMenuOpen) {
      closeMenu();
    }
  });
  
  return <div>...</div>;
};
```

## 迁移检查清单

- [x] 创建 `hooks/useScrollLock.ts`
- [x] 创建 `hooks/useMobileDetection.ts`
- [x] 更新 `components/overlays/Overlay.tsx`
- [x] 更新 `context/OverlayProvider.tsx`
- [x] 更新 `components/LayoutContent.tsx`
- [x] 更新 `components/Sidebar.tsx`
- [x] 更新 `hooks/index.ts` 导出
- [x] 创建文档说明

## 测试建议

1. **移动端菜单**:
   - [ ] 打开菜单，背景不能滚动
   - [ ] 关闭菜单，背景可以滚动
   - [ ] 窗口大小变化时，菜单自动关闭

2. **其他 Overlay**:
   - [ ] 通知面板打开时，背景不能滚动
   - [ ] Hash Games 浮层显示时，背景可以滚动

3. **窗口大小变化**:
   - [ ] 移动端打开菜单，调整到桌面端，菜单自动关闭
   - [ ] 桌面端调整到移动端，状态正常

4. **页面刷新**:
   - [ ] 刷新后，滚动状态正常
   - [ ] 没有样式残留

## 注意事项

1. **不要直接操作 body 样式**: 使用 `useScrollLock` hook
2. **不要自己维护移动端状态**: 使用 `useMobileDetection` hook
3. **检查 body 锁定状态**: 如果需要清理样式，先检查 `document.body.style.position === "fixed"`
4. **执行顺序**: 使用 `useLayout: true` 的组件会优先执行
