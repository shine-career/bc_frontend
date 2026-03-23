# useMemo 使用情况分析报告

## 概述
项目中发现了 **65 处** `useMemo` 的使用。经过分析，存在一些**过度使用**的情况。

## 过度使用的情况

### 1. 对简单操作使用 useMemo

#### MainContent.tsx (第 101-105 行)
```typescript
// ❌ 过度使用：简单的 get 操作不需要 useMemo
const currentTab = useMemo(() => searchParams.get("tab"), [searchParams]);
const categoryFromUrl = useMemo(
  () => searchParams.get("category"),
  [searchParams],
);
```
**建议**：直接使用 `searchParams.get("tab")` 和 `searchParams.get("category")`，因为 `searchParams` 对象本身已经是稳定的引用。

#### DropdownSelect.tsx (第 25-28 行)
```typescript
// ❌ 过度使用：简单的 find 操作，计算成本很低
const selectedOption = useMemo(
  () => options.find((o) => o.value === value),
  [options, value],
);
```
**建议**：直接使用 `options.find((o) => o.value === value)`，除非 options 数组非常大（>1000 项）。

### 2. 对静态常量使用 useMemo

#### app/wallet/page.tsx (第 25-49 行)
```typescript
// ❌ 过度使用：静态对象应该移到组件外部
const tabSlugToName = useMemo(
  () =>
    ({
      deposit: "Deposit",
      withdraw: "Withdraw",
      // ...
    }) as const,
  [],
);

const tabNameToSlug = useMemo(
  () =>
    ({
      Deposit: "deposit",
      Withdraw: "withdraw",
      // ...
    }) as const,
  [],
);
```
**建议**：将这些常量移到组件外部：
```typescript
const TAB_SLUG_TO_NAME = {
  deposit: "Deposit",
  withdraw: "Withdraw",
  // ...
} as const;
```

#### features/wallet/components/Deposit.tsx (第 218-241 行)
```typescript
// ❌ 过度使用：静态映射对象应该移到组件外部
const networkToBlockchain = useMemo(
  () =>
    ({
      ton: "TON",
      btc: "Bitcoin",
      // ...
    }) as Record<string, string>,
  [],
);

const networkToChainAPI = useMemo(
  () =>
    ({
      ton: "TON",
      btc: "BTC",
      // ...
    }) as Record<string, string>,
  [],
);
```
**建议**：移到组件外部作为常量。

#### Footer.tsx (第 31-43 行)
```typescript
// ❌ 过度使用：简单的 map 操作，且 coins 是常量
const coinsList = useMemo(
  () =>
    coins.map((item, index) => (
      <div key={index}>...</div>
    )),
  [],
);
```
**建议**：如果 coins 是常量，可以直接在组件外部定义 `coinsList`，或者直接内联渲染。

### 3. 对简单计算使用 useMemo

#### features/wallet/components/Deposit.tsx (第 246-253 行)
```typescript
// ⚠️ 可能过度使用：简单的 find 操作
const selectedPublicKey = useMemo(() => {
  if (!addresses || addresses.length === 0) return "";
  const entry = addresses.find(
    (a) => a.blockchain?.toLowerCase() === selectedBlockchain?.toLowerCase(),
  );
  return entry?.publicKey || "";
}, [addresses, selectedBlockchain]);
```
**建议**：除非 addresses 数组很大，否则不需要 useMemo。

#### features/wallet/components/Deposit.tsx (第 289-293 行)
```typescript
// ⚠️ 可能过度使用：简单的 find 操作
const selectedFiatBalance = useMemo(() => {
  const code = selectedCurrencyValue?.toUpperCase();
  const item = balances?.find((b) => b.currency?.toUpperCase() === code);
  return item?.amount ?? 0;
}, [balances, selectedCurrencyValue]);
```
**建议**：除非 balances 数组很大，否则不需要 useMemo。

## 合理使用的情况

以下 useMemo 的使用是合理的：

### 1. 复杂的数据转换和计算

#### MainContent.tsx
- `getCurrentCategoryGames` (第 144-167 行)：涉及游戏数据映射和过滤
- `shouldShowSection` (第 204-263 行)：返回函数，涉及复杂的条件判断
- `bannerCards` (第 265-341 行)：涉及国际化翻译，依赖 `t` 函数
- `categoryViewAllLink` (第 395-420 行)：涉及复杂的路由逻辑

#### features/wallet/components/Deposit.tsx
- `currencyOptions` (第 33-86 行)：涉及数组映射、合并和去重
- `networkOptions` (第 102-192 行)：涉及复杂的区块链映射逻辑

#### Sidebar.tsx
- `sidebarData` (第 47-50 行)：依赖动态 categories 和翻译函数
- `serviceItemsWithHandler` (第 53-61 行)：涉及数组映射和函数注入

### 2. 对象/数组字面量（用于 props 稳定性）

#### MainContent.tsx
- `newLaunchesBreakpoints` (第 344-357 行)：对象字面量，用于 Swiper 配置
- `gameManufacturersBreakpoints` (第 359-369 行)：对象字面量，用于 Swiper 配置

这些是合理的，因为可以防止子组件不必要的重渲染。

## 优化建议

### 优先级高（立即优化）

1. **移除对简单 get 操作的 useMemo**
   - `MainContent.tsx` 的 `currentTab` 和 `categoryFromUrl`
   
2. **将静态常量移到组件外部**
   - `app/wallet/page.tsx` 的 `tabSlugToName` 和 `tabNameToSlug`
   - `features/wallet/components/Deposit.tsx` 的 `networkToBlockchain` 和 `networkToChainAPI`

3. **简化 Footer 的 coinsList**
   - 如果 coins 是常量，直接在组件外部定义

### 优先级中（可选优化）

1. **评估简单 find 操作的 useMemo**
   - `DropdownSelect.tsx` 的 `selectedOption`
   - `Deposit.tsx` 的 `selectedPublicKey` 和 `selectedFiatBalance`
   - 如果数组通常很小（<50 项），可以移除 useMemo

## useMemo 使用原则

1. ✅ **应该使用 useMemo 的情况：**
   - 昂贵的计算（数组排序、过滤大量数据、复杂数学运算）
   - 创建对象/数组字面量作为 props（防止子组件重渲染）
   - 依赖多个状态值的复杂计算

2. ❌ **不应该使用 useMemo 的情况：**
   - 简单的属性访问（如 `obj.prop`）
   - 简单的数组操作（如 `find`、`map` 小数组）
   - 静态常量（应该移到组件外部）
   - 计算成本很低的操作

3. ⚠️ **需要评估的情况：**
   - 简单的 find/map 操作（取决于数组大小）
   - 简单的字符串操作

## 总结

项目中存在约 **8-10 处**过度使用 useMemo 的情况，主要集中在：
- 对简单操作的过度优化
- 对静态常量的不必要 memoization
- 对低计算成本操作的优化

建议优先优化静态常量和简单操作，这些改动风险低且能提高代码可读性。
