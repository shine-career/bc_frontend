# 项目快速熟悉指南

## 📋 项目概述

这是一个基于 **Next.js 14** 构建的在线娱乐平台前端项目，支持多种游戏类型（老虎机、真人娱乐、哈希游戏等）、用户认证、钱包管理、推广活动等功能。

**项目名称**: 777OK Casino  
**技术栈**: Next.js 14 + React 18 + TypeScript + Redux Toolkit + Tailwind CSS  
**Node 版本**: 22.x

---

## 🛠️ 技术栈

### 核心框架
- **Next.js 14.2.15** - React 框架，使用 App Router
- **React 18.3.1** - UI 库
- **TypeScript 5** - 类型安全

### 状态管理
- **Redux Toolkit 2.8.2** - 全局状态管理
- **React Context API** - 局部状态管理（Modal、Sidebar、Toast 等）

### 样式方案
- **Tailwind CSS 3.4.17** - 原子化 CSS 框架
- **tailwindcss-animate** - 动画支持
- **CSS Modules** - 局部样式（部分组件）

### UI 组件库
- **Radix UI** - 无障碍组件（Dialog、Dropdown Menu）
- **Lucide React** - 图标库
- **Swiper** - 轮播组件

### 认证与钱包
- **MetaMask SDK** - MetaMask 钱包集成
- **TON Connect** - TON 钱包集成
- **Trust Wallet** - Trust Wallet 集成
- **Google OAuth** - Google 登录

### 国际化
- **i18next 25.8.0** - 国际化框架
- **react-i18next** - React 集成

### 工具库
- **Axios** - HTTP 客户端
- **clsx** + **tailwind-merge** - 类名合并工具
- **qrcode.react** - 二维码生成

---

## 📁 项目结构

```
fronted-old/
├── app/                    # Next.js App Router 页面
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   ├── wallet/            # 钱包页面
│   ├── settings/          # 设置页面
│   ├── promotions/        # 推广活动页面
│   ├── hashgames/         # 哈希游戏页面
│   └── ...
│
├── components/             # 可复用组件
│   ├── ui/                # 基础 UI 组件（按钮、输入框、下拉框等）
│   ├── modals/            # 模态框组件
│   ├── header/            # 头部组件
│   ├── auth/              # 认证相关组件
│   ├── hashgames/         # 哈希游戏组件
│   └── ...
│
├── features/              # 功能模块（按业务划分）
│   ├── wallet/            # 钱包功能
│   ├── settings/          # 设置功能
│   ├── alliance/          # 联盟功能
│   └── helpcenter/       # 帮助中心
│
├── context/               # React Context Providers
│   ├── ModalProvider.tsx
│   ├── SidebarProvider.tsx
│   ├── ToastProvider.tsx
│   └── ...
│
├── store/                 # Redux Store
│   ├── slices/            # Redux Slices
│   │   ├── authSlice.ts   # 认证状态
│   │   ├── walletSlice.ts # 钱包状态
│   │   └── ...
│   └── provider.tsx       # Redux Provider
│
├── hooks/                 # 自定义 Hooks
│   ├── useAuthInit.ts
│   ├── useClickOutside.ts
│   └── ...
│
├── lib/                   # 工具函数库
│   ├── api.ts             # API 服务
│   ├── auth.ts            # 认证工具
│   ├── validation.ts      # 表单验证
│   └── ...
│
├── types/                 # TypeScript 类型定义
│   └── api.ts             # API 类型
│
├── public/                # 静态资源
│   ├── images/            # 图片
│   ├── icons/             # 图标
│   └── ...
│
└── docs/                  # 项目文档
    ├── PROJECT_OVERVIEW.md
    └── ...
```

---

## 🎯 核心功能模块

### 1. 用户认证 (`store/slices/authSlice.ts`)

**支持的登录方式**:
- 邮箱/密码登录
- Google OAuth
- TON 钱包登录
- MetaMask 登录
- Trust Wallet 登录
- Telegram 登录

**主要功能**:
- 用户注册/登录
- 邮箱验证
- 密码设置/修改
- 用户资料管理
- Token 管理（localStorage + Cookie）

**开发测试**:
```javascript
// 在浏览器控制台使用模拟登录
window.mockLogin()
```

### 2. 钱包系统 (`features/wallet/`)

**功能模块**:
- 充值 (`Deposit.tsx`)
- 提现 (`Withdraw.tsx`)
- 兑换 (`Swap.tsx`)
- 交易记录 (`Transaction.tsx`)
- 游戏历史 (`GameHistory.tsx`)
- 数据统计 (`DataStatistics.tsx`)

**状态管理**: `store/slices/walletSlice.ts`

### 3. 游戏系统

**游戏类型**:
- 老虎机 (`app/slots/`)
- 真人娱乐 (`app/live-casino/`)
- 哈希游戏 (`app/hashgames/`)
  - 牛牛 (`niuniu/`)
  - 大小 (`bigsmall/`)
  - 单双 (`oddeven/`)
  - 庄闲 (`bankerplayer/`)
  - 幸运 (`lucky/`)
- 体育投注 (`app/sports/`)
- 桌游 (`app/table-games/`)

**游戏管理**: `context/GameProvider.tsx`

### 4. 推广活动 (`app/promotions/`)

**活动类型**:
- 首存奖励
- 签到奖励
- 存款奖金
- 哈希挑战
- 电子提交
- 等等...

### 5. UI 组件系统 (`components/ui/`)

**统一组件架构**:
- **基础组件** (Base): 纯 UI，无状态
  - `ButtonBase` - 按钮基础组件
  - `InputBase` - 输入框基础组件
  - `DropdownBase` - 下拉框基础组件
- **逻辑组件**: 包装基础组件，添加状态管理
  - `Button` - 带逻辑的按钮
  - `Input` - 带逻辑的输入框
  - `Dropdown` - 带逻辑的下拉框
- **变体组件**: 预配置的便捷组件
  - `BlackButton`, `TDButton`, `FlatButton`

**使用方式**:
```typescript
import { Button, Input, Dropdown } from '@/components/ui';
```

### 6. 布局系统

**统一布局组件**: `components/PageContainer.tsx`

**支持的变体**:
- `default` - 默认宽度 (max-w-7xl)
- `wide` - 宽屏 (max-w-[1920px])
- `narrow` - 窄屏 (max-w-4xl)
- `full` - 全宽

**使用方式**:
```typescript
import PageContainer from '@/components/PageContainer';

<PageContainer variant="default" padding="sm">
  {/* 内容 */}
</PageContainer>
```

### 7. 模态框系统 (`components/modals/`)

**统一模态框容器**: `components/modals/ModalContainer.tsx`

**支持的模态框**:
- `AuthModal` - 认证模态框
- `GameSearch` - 游戏搜索
- `CustomizeChipModal` - 筹码自定义
- `MobileSettingsModal` - 移动端设置
- 等等...

### 8. 国际化 (`lib/i18n.ts`)

**支持语言**: 通过 `context/I18nProvider.tsx` 管理

**使用方式**:
```typescript
import { useI18n } from '@/context/I18nProvider';

const { t } = useI18n();
const text = t('navigation.wallet');
```

---

## 🚀 快速开始

### 环境要求
- Node.js 22.x
- npm / yarn / pnpm

### 安装依赖
```bash
npm install
```

### 环境配置
```bash
cp .env.example .env.local
```

编辑 `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### 开发运行
```bash
npm run dev
```

访问: http://localhost:3000

### 构建生产版本
```bash
npm run build
npm start
```

---

## 📝 常用命令

```bash
# 开发
npm run dev              # 启动开发服务器

# 构建
npm run build            # 构建生产版本
npm start                # 启动生产服务器

# 代码质量
npm run lint             # 检查代码规范
npm run lint:fix         # 自动修复代码规范问题
npm run format           # 格式化代码
npm run format:check     # 检查代码格式
```

---

## 🏗️ 架构设计

### 状态管理策略

**Redux Toolkit** - 全局状态:
- 用户认证 (`authSlice`)
- 钱包数据 (`walletSlice`)
- 游戏数据 (`carouselSlice`)
- 加载状态 (`loadingSlice`)
- 用户设置 (`userSettingsSlice`)
- 国际化 (`i18nSlice`)

**React Context** - 局部状态:
- Modal 管理 (`ModalProvider`)
- Sidebar 状态 (`SidebarProvider`)
- Toast 通知 (`ToastProvider`)
- 游戏状态 (`GameProvider`)
- 国际化 (`I18nProvider`)

### 组件设计原则

1. **UI/逻辑分离**: 基础组件（纯 UI）+ 逻辑组件（状态管理）
2. **统一导入**: 所有 UI 组件从 `@/components/ui` 统一导出
3. **类型安全**: 完整的 TypeScript 类型定义
4. **可复用性**: 组件设计遵循单一职责原则

### 代码组织原则

1. **按功能划分**: `features/` 目录按业务功能组织
2. **按类型划分**: `components/` 目录按组件类型组织
3. **工具函数集中**: `lib/` 目录存放所有工具函数
4. **类型定义集中**: `types/` 目录存放所有类型定义

---

## 🔧 重要文件说明

### 配置文件
- `next.config.js` - Next.js 配置
- `tailwind.config.ts` - Tailwind CSS 配置
- `tsconfig.json` - TypeScript 配置
- `.env.local` - 环境变量（需自行创建）

### 核心文件
- `app/layout.tsx` - 根布局，包含所有 Providers
- `middleware.ts` - Next.js 中间件（认证检查等）
- `store/provider.tsx` - Redux Provider
- `lib/api.ts` - API 服务封装

### 工具文件
- `lib/mockAuth.ts` - 模拟登录工具（开发用）
- `lib/validation.ts` - 表单验证工具
- `lib/utils.ts` - 通用工具函数

---

## 📚 开发指南

### 添加新页面

1. 在 `app/` 目录下创建新路由目录
2. 创建 `page.tsx` 文件
3. 使用 `PageContainer` 统一布局

```typescript
import PageContainer from '@/components/PageContainer';

export default function NewPage() {
  return (
    <PageContainer variant="default" padding="sm">
      {/* 页面内容 */}
    </PageContainer>
  );
}
```

### 添加新组件

1. **UI 组件**: 放在 `components/ui/` 目录
2. **业务组件**: 放在 `components/` 或 `features/` 目录
3. 遵循 UI/逻辑分离原则

### 使用 Redux

```typescript
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/authSlice';

// 在组件中使用
const dispatch = useAppDispatch();
const user = useAppSelector(state => state.auth.user);

// 调用 action
dispatch(loginUser({ email, password }));
```

### 使用 Context

```typescript
import { useModal } from '@/context/ModalProvider';
import { useToast } from '@/context/ToastProvider';

const { openModal, closeModal } = useModal();
const { showSuccess, showError } = useToast();
```

### API 调用

```typescript
import { apiService } from '@/lib/api';
import { API_ENDPOINTS } from '@/types/api';

const data = await apiService.get(API_ENDPOINTS.PROFILE);
```

---

## 🎨 样式指南

### Tailwind CSS 使用

项目使用 Tailwind CSS，支持响应式设计：

```typescript
<div className="w-full md:w-1/2 lg:w-1/3">
  {/* 响应式宽度 */}
</div>
```

### 自定义颜色

在 `tailwind.config.ts` 中定义的自定义颜色：
- `dodger-blue` - 主蓝色
- `casper` - 文字灰色
- `white-4`, `white-8` - 半透明白色
- 等等...

### 动画

使用 `tailwindcss-animate` 和自定义动画类：
- `duration-250`, `duration-600` - 自定义时长
- `ease-bezier-1`, `ease-bezier-1.5` - 自定义缓动

---

## 🔐 认证流程

### 登录流程

1. 用户输入邮箱/密码或选择第三方登录
2. 调用 `loginUser` action
3. 后端返回 token 和用户信息
4. 保存 token 到 localStorage 和 Cookie
5. 更新 Redux store
6. 触发认证事件通知其他组件

### Token 管理

- **存储位置**: localStorage (`auth_token`) + HTTP-only Cookie
- **请求头**: `Authorization: Bearer <token>`
- **刷新**: 通过 `refreshToken` action

### 开发测试

使用模拟登录（仅开发环境）:
```javascript
window.mockLogin()
```

---

## 📱 响应式设计

### 断点
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

### 移动端优化
- 侧边栏在移动端自动收起
- 使用 `MobileHeader` 组件
- 底部导航栏 (`BottomBar`)

---

## 🐛 调试技巧

### Redux DevTools
安装 Redux DevTools 浏览器扩展，可以查看和调试 Redux 状态。

### 控制台工具
- `window.mockLogin()` - 模拟登录
- 查看 localStorage 中的 `auth_token`
- 查看 Redux store 状态

### 常见问题

1. **导入错误**: 确保使用 `@/` 路径别名
2. **样式不生效**: 检查 Tailwind 配置和类名拼写
3. **API 错误**: 检查 `.env.local` 中的 API 地址
4. **类型错误**: 运行 `npm run lint` 检查类型

---

## 📖 相关文档

- [模拟登录使用说明](./mock-login-usage.md)
- [布局重构完成总结](./layout-refactoring-complete.md)
- [UI 组件重构总结](./ui-components-complete.md)
- [未使用代码清理总结](./unused-code-cleanup-complete.md)

---

## 🤝 贡献指南

### 代码规范
- 使用 TypeScript，避免 `any` 类型
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 组件使用函数式组件 + Hooks

### 提交规范
- 提交前运行 `npm run lint` 和 `npm run format:check`
- 提交信息清晰描述改动内容

---

## 📞 联系方式

如有问题，请查看项目文档或联系开发团队。

---

**最后更新**: 2024年
