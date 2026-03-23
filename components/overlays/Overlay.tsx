"use client";

import React, { ReactNode, useEffect } from "react";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useMobileDetection } from "@/hooks/useMobileDetection";

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  backdropClassName?: string;
  contentClassName?: string;
  zIndex?: number;
  preventScroll?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
}

const Overlay: React.FC<OverlayProps> = ({
  isOpen,
  onClose,
  children,
  className = "fixed inset-0",
  backdropClassName = "absolute inset-0 bg-black/40",
  contentClassName = "",
  zIndex = 100,
  preventScroll = true,
  closeOnEscape = true,
  closeOnBackdropClick = true,
}) => {
  const isMobile = useMobileDetection();

  // 使用统一的滚动锁定管理
  // 使用 useLayoutEffect 确保在 LayoutContent 的 useEffect 之前执行
  // 注意：只有在移动端且 isOpen 时才锁定滚动
  // 如果从移动端变为桌面端，isMobile 变为 false，会自动解锁
  useScrollLock({
    isLocked: isOpen && preventScroll && isMobile,
    isMobile,
    useLayout: true, // 使用 useLayoutEffect 确保优先执行
  });

  // Handle escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, closeOnEscape, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`${className} z-[${zIndex}]`} style={{ zIndex }}>
      {closeOnBackdropClick && (
        <div className={backdropClassName} onClick={onClose} />
      )}
      <div className={contentClassName}>{children}</div>
    </div>
  );
};

export default Overlay;
