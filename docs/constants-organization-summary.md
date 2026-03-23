# 常量统一管理总结

## 完成时间
2024年（当前会话）

## 优化目标

将所有常量统一管理到一个文件夹中，提高代码的可维护性和可查找性。

---

## 新的目录结构

```
constants/
├── index.ts          # 统一导出所有常量
├── api.ts            # API 相关常量（API_BASE_URL, API_ENDPOINTS）
├── homepage.ts       # 首页相关常量
├── sidebar.ts        # 侧边栏相关常量
└── categories.ts     # 游戏分类配置常量
```

---

## 已完成的优化

### 1. 创建统一的常量目录 ✅

创建了 `constants/` 目录，按功能分类组织常量文件。

### 2. API 常量 (`constants/api.ts`) ✅

**内容**:
- `API_BASE_URL` - API 基础 URL
- `API_ENDPOINTS` - 所有 API 端点定义

**原位置**: `types/api.ts`  
**新位置**: `constants/api.ts`  
**兼容性**: `types/api.ts` 重新导出，保持向后兼容

### 3. 首页常量 (`constants/homepage.ts`) ✅

**内容**:
- `STATUS_OPTIONS` - 状态选项列表
- `TAB_TO_VIEW_ALL_ROUTE` - Tab 到路由的映射
- `NEW_LAUNCHES_BREAKPOINTS` - 新游戏轮播断点配置
- `GAME_MANUFACTURERS_BREAKPOINTS` - 游戏厂商轮播断点配置

**原位置**: `lib/main-content-constants.ts`  
**新位置**: `constants/homepage.ts`  
**重命名**: `statusOptions` → `STATUS_OPTIONS`, `tabToViewAllRoute` → `TAB_TO_VIEW_ALL_ROUTE`

### 4. 侧边栏常量 (`constants/sidebar.ts`) ✅

**内容**:
- `topButtons` - 顶部按钮配置
- `navigationItems` - 导航项
- `gameCategories` - 游戏分类
- `membershipItems` - 会员相关项
- `tutorialItems` - 教程项
- `serviceItems` - 服务项
- `collapsedOnlyItems` - 仅折叠时显示的项
- `paymentMethods` - 支付方式
- `appDownloads` - 应用下载选项
- `languageData` - 语言数据
- `sidebarSections` - 侧边栏章节结构
- 相关类型定义

**原位置**: `lib/sidebar-data.ts`  
**新位置**: `constants/sidebar.ts`

### 5. 分类配置常量 (`constants/categories.ts`) ✅

**内容**:
- `CATEGORY_CONFIG` - 游戏分类配置映射
- `CategoryConfig` 类型定义

**原位置**: `lib/category-config.ts`  
**新位置**: `constants/categories.ts`  
**兼容性**: `lib/category-config.ts` 重新导出，保持向后兼容

### 6. 统一导出文件 (`constants/index.ts`) ✅

创建了统一的导出文件，方便从单一入口导入所有常量：

```typescript
import {
  API_BASE_URL,
  API_ENDPOINTS,
  STATUS_OPTIONS,
  TAB_TO_VIEW_ALL_ROUTE,
  languageData,
  CATEGORY_CONFIG,
} from '@/constants';
```

---

## 更新的文件

### 导入路径更新

**API 常量** (8个文件):
- `lib/api.ts`
- `lib/auth.ts`
- `lib/axios.ts`
- `lib/metamask.ts`
- `lib/trustwallet.ts`
- `lib/tonAuthService.ts`
- `components/modals/AuthModal.tsx`
- `context/GamesProvider.tsx`

**侧边栏常量** (8个文件):
- `lib/sidebar-data-i18n.ts`
- `components/Sidebar.tsx`
- `components/SidebarLanguageSection.tsx`
- `components/SidebarSections.tsx`
- `components/SidebarTopSection.tsx`
- `components/SidebarBottomSection.tsx`
- `components/ui/Button/SidebarButton.tsx`

**首页常量** (2个文件):
- `features/homepage/components/MainContent.tsx`
- `features/homepage/main-content/LatestBetsTable.tsx`

**分类配置** (2个文件):
- `lib/category-icons.ts`
- `lib/game-mapper.ts`

### 兼容性处理

为了保持向后兼容，以下文件重新导出常量：

- `types/api.ts` - 重新导出 `API_BASE_URL` 和 `API_ENDPOINTS`
- `lib/category-config.ts` - 重新导出 `CATEGORY_CONFIG` 和 `CategoryConfig`

---

## 使用方式

### 方式 1: 从统一入口导入（推荐）

```typescript
import {
  API_BASE_URL,
  API_ENDPOINTS,
  STATUS_OPTIONS,
  languageData,
  CATEGORY_CONFIG,
} from '@/constants';
```

### 方式 2: 从具体文件导入

```typescript
import { API_BASE_URL, API_ENDPOINTS } from '@/constants/api';
import { STATUS_OPTIONS } from '@/constants/homepage';
import { languageData } from '@/constants/sidebar';
import { CATEGORY_CONFIG } from '@/constants/categories';
```

### 方式 3: 从兼容性文件导入（向后兼容）

```typescript
// 仍然可以工作，但不推荐
import { API_BASE_URL, API_ENDPOINTS } from '@/types/api';
import { CATEGORY_CONFIG } from '@/lib/category-config';
```

---

## 常量命名规范

### 命名约定

- **常量数组/对象**: 使用 `PascalCase`，例如 `STATUS_OPTIONS`, `CATEGORY_CONFIG`
- **配置对象**: 使用 `camelCase`，例如 `languageData`, `topButtons`
- **类型定义**: 使用 `PascalCase`，例如 `CategoryConfig`, `SidebarItem`

### 已重命名的常量

- `statusOptions` → `STATUS_OPTIONS`
- `tabToViewAllRoute` → `TAB_TO_VIEW_ALL_ROUTE`

---

## 文件统计

- **创建文件**: 5 个（`constants/` 目录下的文件）
- **删除文件**: 2 个（`lib/sidebar-data.ts`, `lib/main-content-constants.ts`）
- **更新导入**: 20+ 个文件
- **兼容性文件**: 2 个（保持向后兼容）

---

## 优势

### 1. 统一管理
- ✅ 所有常量集中在一个目录，易于查找和维护
- ✅ 清晰的分类组织，按功能划分

### 2. 易于维护
- ✅ 修改常量只需在一个地方进行
- ✅ 减少重复定义的风险

### 3. 类型安全
- ✅ 完整的 TypeScript 类型定义
- ✅ 统一的导出接口

### 4. 向后兼容
- ✅ 旧代码仍然可以工作
- ✅ 逐步迁移，不影响现有功能

---

## 后续建议

### 1. 逐步迁移

建议逐步将其他分散的常量也迁移到 `constants/` 目录：

- 验证规则常量
- 错误消息常量
- UI 配置常量
- 业务规则常量

### 2. 创建子目录

如果常量文件过多，可以考虑按模块创建子目录：

```
constants/
├── api/
│   ├── endpoints.ts
│   └── config.ts
├── ui/
│   ├── breakpoints.ts
│   └── colors.ts
└── business/
    ├── validation.ts
    └── rules.ts
```

### 3. 文档化

为每个常量文件添加详细的 JSDoc 注释，说明常量的用途和使用场景。

---

## 验证

运行以下命令验证优化结果：

```bash
# 检查 linter
npm run lint

# 检查构建
npm run build
```

✅ **构建成功** - 所有常量已正确迁移和更新

---

**最后更新**: 2024年
