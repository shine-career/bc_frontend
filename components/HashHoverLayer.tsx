"use client";

/**
 * Hash Hover Layer Component
 *
 * Hash Games 悬浮面板组件
 * 显示在侧边栏附近的游戏列表面板
 *
 * 特性：
 * - 模块化设计，逻辑分离到 hook
 * - 性能优化（React.memo, useMemo, useCallback）
 * - 响应式定位
 * - 平滑的显示/隐藏动画
 */

import React, { memo } from "react";
import { useHashHoverPanel } from "@/hooks/useHashHoverPanel";
import CasinoGames from "@/components/ui/CasinoGames";

interface HashHoverLayerProps {
  /**
   * 面板关闭回调
   */
  onClose?: () => void;
}

/**
 * Hash Hover Layer Component
 *
 * 使用 React.memo 优化性能，只在 props 变化时重渲染
 */
const HashHoverLayer: React.FC<HashHoverLayerProps> = memo(({ onClose }) => {
  const { panelStyle, handleMouseEnter, handleMouseLeave, isVisible } =
    useHashHoverPanel({ onClose });

  // 如果不可见，不渲染（性能优化）
  if (!isVisible) {
    return null;
  }

  return (
    <div
      className="fixed top-0 z-[120] transition-all duration-200 ease-out"
      style={panelStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="dialog"
      aria-label="Hash Games Panel"
    >
      <CasinoGames />
    </div>
  );
});

HashHoverLayer.displayName = "HashHoverLayer";

export default HashHoverLayer;
