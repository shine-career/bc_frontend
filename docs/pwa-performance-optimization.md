# PWA 手机发热优化方案

## 🔥 问题分析

手机发热主要由以下原因导致：
1. **频繁的 JavaScript 执行** - CPU 持续高负载
2. **频繁的 DOM 操作** - 触发重排和重绘
3. **频繁的网络请求** - 网络和 CPU 双重负载
4. **高频率定时器** - setInterval/setTimeout 执行过频
5. **动画和滚动** - 持续的重绘操作
6. **内存泄漏** - 导致内存占用持续增长

## ✅ 已实施的优化

### 1. 节流和防抖
- ✅ 已实现 `throttle` 和 `debounce` 函数
- ✅ resize 事件已使用节流（200ms）
- ✅ scroll 事件已使用防抖

### 2. 定时器优化
- ✅ MetaMask 检测间隔：100ms → 500ms
- ✅ Trust Wallet 检测间隔：100ms → 500ms
- ✅ PageLoader 进度更新：100ms → 200ms

## 🚀 新增优化方案

### 1. 性能工具函数 (`lib/performance-utils.ts`)

#### 功能
- **智能定时器** - 根据设备性能和页面可见性自动调整频率
- **节流 RAF** - 优化动画性能，降低帧率
- **设备性能检测** - 根据设备性能调整策略
- **批量 DOM 更新** - 减少重排和重绘
- **延迟非关键任务** - 使用 requestIdleCallback

### 2. 需要优化的组件

#### 高优先级

1. **PageLoader** (`components/ui/PageLoader.tsx`)
   - 当前：`setInterval` 100ms
   - 优化：使用智能定时器，根据设备性能调整

2. **SwiperSlider** (`components/ui/slider/SwiperSlider.tsx`)
   - 检查自动播放频率
   - 优化进度条更新频率

3. **Security 组件** (`features/settings/components/Security.tsx`)
   - 检查定时器使用情况

#### 中优先级

4. **事件监听器优化**
   - 确保所有 resize/scroll 事件都使用节流/防抖
   - 使用 `passive: true` 选项

5. **动画优化**
   - 使用 CSS transform 替代 position 变化
   - 使用 `will-change` 提示浏览器优化

6. **图片优化**
   - 使用 WebP/AVIF 格式
   - 懒加载图片
   - 响应式图片尺寸

## 📋 实施步骤

### 步骤 1: 优化 PageLoader

```typescript
// 使用智能定时器替代 setInterval
import { smartInterval } from '@/lib/performance-utils';

const cleanup = smartInterval(() => {
  // 更新进度
}, 200); // 基础间隔 200ms，会根据设备性能自动调整
```

### 步骤 2: 优化 Swiper 自动播放

```typescript
// 根据设备性能调整自动播放延迟
const performanceLevel = getDevicePerformanceLevel();
const autoplayDelay = performanceLevel === 'low' ? 5000 : 3000;
```

### 步骤 3: 优化动画

```typescript
// 使用节流的 requestAnimationFrame
import { throttledRAF } from '@/lib/performance-utils';

const cleanup = throttledRAF(() => {
  // 动画更新
}, getRecommendedFPS());
```

### 步骤 4: 延迟非关键任务

```typescript
// 延迟执行非关键任务
import { deferNonCriticalTask } from '@/lib/performance-utils';

deferNonCriticalTask(() => {
  // 非关键操作
}, 'low');
```

## 🎯 性能指标目标

| 指标 | 当前 | 目标 | 优化方法 |
|------|------|------|----------|
| CPU 使用率 | 高 | 降低 30-50% | 智能定时器、节流 |
| 内存占用 | 未知 | 稳定 | 清理定时器、避免泄漏 |
| 帧率 | 不稳定 | 30fps+ | 节流 RAF |
| 电池消耗 | 高 | 降低 40% | 后台降频、减少更新 |

## 🔍 监控建议

1. **性能监控**
   - 使用 Performance API 监控
   - 记录关键性能指标

2. **用户反馈**
   - 收集发热反馈
   - 监控崩溃率

3. **A/B 测试**
   - 对比优化前后效果
   - 逐步推广优化

## 📝 注意事项

1. **渐进式优化** - 不要一次性应用所有优化
2. **测试验证** - 在真实设备上测试
3. **用户体验** - 确保优化不影响功能
4. **兼容性** - 考虑旧设备兼容性

## 🔄 持续优化

1. 定期审查定时器使用
2. 监控性能指标
3. 根据用户反馈调整
4. 关注新的性能优化技术
