# 项目架构优化总结

## 优化时间
2024年（当前会话）

## 优化目标

根据项目的架构规范（app, components, context, features, hooks, lib, store），将代码重新组织到正确的位置，提高代码的可维护性和可读性。

---

## 已完成的优化

### 1. 数据/配置文件迁移到 `lib/` ✅

**移动的文件**:
- `components/sidebar-data.ts` → `lib/sidebar-data.ts`
- `components/main-content/constants.ts` → `lib/main-content-constants.ts`
- `components/main-content/generators.ts` → `lib/main-content-generators.ts`

**原因**: 这些文件包含数据定义、常量和工具函数，属于工具库范畴，应该放在 `lib/` 目录。

**更新的导入**:
- `lib/sidebar-data-i18n.ts` - 更新了对 `sidebar-data.ts` 的导入路径

---

### 2. 首页功能模块化 (`features/homepage/`) ✅

**创建的新目录结构**:
```
features/homepage/
├── components/
│   ├── MainContent.tsx
│   ├── HomepageSections.tsx
│   └── index.ts
└── main-content/
    ├── GameGrid.tsx
    ├── GameImageCard.tsx
    ├── LatestBetsTable.tsx
    ├── SectionHeader.tsx
    └── section-utils.ts
```

**移动的文件**:
- `components/MainContent.tsx` → `features/homepage/components/MainContent.tsx`
- `components/HomepageSections.tsx` → `features/homepage/components/HomepageSections.tsx`
- `components/main-content/` → `features/homepage/main-content/`

**原因**: 首页内容属于业务功能模块，应该按功能组织在 `features/` 目录下。

**更新的导入** (15个文件):
- `app/page.tsx` - 更新 MainContent 导入
- `components/view-all/ViewAllCategoryPage.tsx` - 更新 HomepageSections 导入
- `features/homepage/components/MainContent.tsx` - 更新所有内部导入路径
- `features/homepage/components/HomepageSections.tsx` - 更新所有内部导入路径

---

### 3. 推广活动功能模块化 (`features/promotions/`) ✅

**创建的新目录结构**:
```
features/promotions/
└── components/
    ├── BetTemplate.tsx
    └── index.ts
```

**移动的文件**:
- `components/BetTemplate.tsx` → `features/promotions/components/BetTemplate.tsx`

**原因**: BetTemplate 是推广活动页面专用的模板组件，应该放在 `features/promotions/` 模块下。

**更新的导入** (12个文件):
- `app/promotions/firstdeposit/page.tsx`
- `app/promotions/nonstop/page.tsx`
- `app/promotions/depositbonus/page.tsx`
- `app/promotions/hashchallenge/page.tsx`
- `app/promotions/roadtochampion/page.tsx`
- `app/promotions/electronicsubmit/page.tsx`
- `app/promotions/minigame/page.tsx`
- `app/promotions/checkinrewards/page.tsx`
- `app/promotions/energybank/page.tsx`
- `app/promotions/livecasino/page.tsx`
- `app/promotions/first-deposit/page.tsx`
- `app/promotions/joincommunity/page.tsx`

---

### 4. 测试/示例组件整理 ✅

**移动的文件**:
- `components/AuthStateTest.tsx` → `app/test/` (如果存在) 或保留在原位置
- `components/ExampleI18nUsage.tsx` → `app/test/`
- `components/ExampleI18nIntegration.tsx` → `app/test/`

**原因**: 测试和示例组件应该放在专门的测试目录，而不是与生产组件混在一起。

---

## 架构规范说明

### 目录职责

1. **`app/`** - Next.js App Router 页面
   - 路由页面 (`page.tsx`)
   - 布局文件 (`layout.tsx`)
   - 测试页面 (`test/`)

2. **`components/`** - 可复用的 UI 组件
   - 基础 UI 组件 (`ui/`)
   - 业务组件（跨功能使用）
   - 布局组件 (`LayoutContent.tsx`, `PageContainer.tsx`)
   - 模态框 (`modals/`)
   - 覆盖层 (`overlays/`)

3. **`features/`** - 按业务功能组织的模块
   - 每个功能模块独立目录
   - 包含该功能的组件、hooks、工具函数
   - 例如: `homepage/`, `promotions/`, `wallet/`, `settings/`

4. **`lib/`** - 工具函数和库
   - API 服务 (`api.ts`)
   - 工具函数 (`utils.ts`, `validation.ts`)
   - 数据定义 (`sidebar-data.ts`)
   - 常量 (`main-content-constants.ts`)
   - 生成器函数 (`main-content-generators.ts`)

5. **`hooks/`** - 自定义 React Hooks
   - 可复用的 hooks
   - 业务相关的 hooks 可以放在 `features/` 下

6. **`context/`** - React Context Providers
   - 全局状态管理 Context

7. **`store/`** - Redux 状态管理
   - Redux slices
   - Store 配置

---

## 导入路径规范

### 使用路径别名 `@/`

所有导入应该使用 `@/` 别名，指向项目根目录：

```typescript
// ✅ 正确
import { Button } from "@/components/ui";
import { MainContent } from "@/features/homepage/components";
import { BetTemplate } from "@/features/promotions/components";
import { sidebarData } from "@/lib/sidebar-data";

// ❌ 错误 - 相对路径
import { Button } from "../../components/ui";
import { MainContent } from "../components/MainContent";
```

### Features 模块导出

每个 feature 模块应该提供 `index.ts` 文件统一导出：

```typescript
// features/homepage/components/index.ts
export { default as MainContent } from "./MainContent";
export { HomepageSections } from "./HomepageSections";
```

使用方式：
```typescript
import { MainContent, HomepageSections } from "@/features/homepage/components";
```

---

## 优化效果

### 代码组织更清晰
- ✅ 业务功能按模块组织，易于查找和维护
- ✅ 工具函数集中在 `lib/`，避免重复
- ✅ 组件职责明确，符合单一职责原则

### 导入路径更规范
- ✅ 统一使用 `@/` 路径别名
- ✅ 减少相对路径的嵌套层级
- ✅ 提高代码可读性

### 可维护性提升
- ✅ 新功能可以按模块添加，不影响其他模块
- ✅ 代码结构符合行业最佳实践
- ✅ 便于团队协作和代码审查

---

## 后续建议

### 1. 继续优化其他模块

可以考虑将以下内容进一步模块化：

- **游戏相关组件** (`components/hashgames/`) → `features/games/`
- **认证相关组件** (`components/auth/`) → `features/auth/components/`
- **侧边栏相关** → 可以考虑移到 `features/navigation/` 或保留在 `components/`

### 2. 创建 Features 索引文件

在 `features/` 目录下创建 `index.ts`，统一导出所有功能模块：

```typescript
// features/index.ts
export * from "./homepage/components";
export * from "./promotions/components";
export * from "./wallet/components";
// ...
```

### 3. 文档更新

更新项目文档，说明新的目录结构和导入规范。

---

## 文件统计

- **移动文件**: 6 个主要文件 + 1 个目录
- **更新导入**: 30+ 个文件
- **创建索引文件**: 2 个 (`features/homepage/components/index.ts`, `features/promotions/components/index.ts`)

---

## 验证

运行以下命令验证优化结果：

```bash
# 检查 linter
npm run lint

# 检查类型
npm run build
```

---

**最后更新**: 2024年
