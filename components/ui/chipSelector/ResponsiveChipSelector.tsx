import { useState, useEffect } from "react";
import { ChipSelector } from "./ChipSelector";
import { MobileChipSelector } from "./MobileChipSelector";
import MenuModal from "@/components/modals/MenuModal";
import ChangeGameModal from "@/components/modals/ChangeGameModal";
import { throttle } from "@/lib/throttle-debounce";

export function ResponsiveChipSelector() {
  const [isMobile, setIsMobile] = useState(false);
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isChangeMenuModalOpen, setIsChangeMenuModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Mark as client-side to prevent hydration mismatch
    setIsClient(true);

    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Check on mount
    checkIsMobile();

    // 使用节流函数优化 resize 事件处理
    const throttledCheckIsMobile = throttle(checkIsMobile, 200);

    // Listen for resize events
    window.addEventListener("resize", throttledCheckIsMobile);

    // Cleanup
    return () => {
      window.removeEventListener("resize", throttledCheckIsMobile);
      throttledCheckIsMobile.cancel();
    };
  }, []);

  const handleMenuClick = () => {
    setIsMenuModalOpen(true);
  };

  const handleCloseMenuModal = () => {
    setIsMenuModalOpen(false);
  };

  const toggleChangeGameModal = () => {
    setIsChangeMenuModalOpen(!isChangeMenuModalOpen);
  };

  // Prevent hydration mismatch by showing the same content on server and client initially
  if (!isClient) {
    return (
      <>
        <ChipSelector />
        <MenuModal isOpen={isMenuModalOpen} onClose={handleCloseMenuModal} />
        <ChangeGameModal
          isOpen={isChangeMenuModalOpen}
          onClose={toggleChangeGameModal}
        />
      </>
    );
  }

  return (
    <>
      {isMobile ? (
        <MobileChipSelector
          onMenuClick={handleMenuClick}
          onGridClick={toggleChangeGameModal}
        />
      ) : (
        <ChipSelector />
      )}

      {/* Menu Modal - Rendered at higher level to avoid bottom bar conflicts */}
      <MenuModal isOpen={isMenuModalOpen} onClose={handleCloseMenuModal} />
      <ChangeGameModal
        isOpen={isChangeMenuModalOpen}
        onClose={toggleChangeGameModal}
      />
    </>
  );
}
