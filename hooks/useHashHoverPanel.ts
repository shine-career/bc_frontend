/**
 * Hash Hover Panel Hook
 * 管理 Hash Games 悬浮面板的状态和交互逻辑
 */

import { useCallback, useMemo } from "react";
import { useSidebar } from "@/context/SidebarProvider";
import { useSidebarPosition } from "@/hooks/useSidebarPosition";

interface UseHashHoverPanelOptions {
  /**
   * 面板关闭回调
   */
  onClose?: () => void;
}

interface UseHashHoverPanelReturn {
  /**
   * 面板样式
   */
  panelStyle: React.CSSProperties;
  /**
   * 鼠标移入处理函数
   */
  handleMouseEnter: () => void;
  /**
   * 鼠标移出处理函数
   */
  handleMouseLeave: () => void;
  /**
   * 面板是否可见
   */
  isVisible: boolean;
}

/**
 * Hash Hover Panel Hook
 *
 * 功能：
 * 1. 管理面板的位置和样式
 * 2. 处理鼠标进入/离开事件
 * 3. 优化性能，避免不必要的重渲染
 *
 * @param options 配置选项
 * @returns 面板相关的状态和处理函数
 */
export function useHashHoverPanel(
  options: UseHashHoverPanelOptions = {}
): UseHashHoverPanelReturn {
  const { onClose } = options;
  const {
    hashHoverTop,
    cancelCloseHashHover,
    scheduleCloseHashHover,
    isHashHoverOpen,
  } = useSidebar();
  const { leftPosition } = useSidebarPosition();

  // 鼠标移入面板时，取消关闭操作
  const handleMouseEnter = useCallback(() => {
    cancelCloseHashHover?.();
  }, [cancelCloseHashHover]);

  // 鼠标移出面板时，延迟关闭
  const handleMouseLeave = useCallback(() => {
    scheduleCloseHashHover?.();
  }, [scheduleCloseHashHover]);

  // 优化样式计算，使用 useMemo 避免重复计算
  const panelStyle = useMemo<React.CSSProperties>(
    () => ({
      position: "fixed",
      top: hashHoverTop || 0,
      left: `calc(${leftPosition || "248px"} + 8px)`,
      zIndex: 120,
    }),
    [leftPosition, hashHoverTop]
  );

  return {
    panelStyle,
    handleMouseEnter,
    handleMouseLeave,
    isVisible: isHashHoverOpen,
  };
}
