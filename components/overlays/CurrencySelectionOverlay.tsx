"use client";

import React from "react";
import Overlay from "./Overlay";
import CurrencySelectionModal from "@/components/modals/CurrencySelectionModal";

interface CurrencySelectionOverlayProps {
  onClose: () => void;
}

const CurrencySelectionOverlay: React.FC<CurrencySelectionOverlayProps> = ({
  onClose,
}) => {
  return (
    <Overlay
      isOpen={true}
      onClose={onClose}
      className="fixed inset-0"
      backdropClassName="absolute inset-0 bg-black/50 backdrop-blur-sm"
      contentClassName="fixed inset-0 z-[10001] flex items-end sm:items-center justify-center p-0 sm:p-4"
      zIndex={10000}
      closeOnBackdropClick={true}
      closeOnEscape={true}
    >
      <div className="lg:hidden w-full h-full">
        <CurrencySelectionModal onClose={onClose} />
      </div>
      <div className="hidden lg:block">
        <CurrencySelectionModal onClose={onClose} />
      </div>
    </Overlay>
  );
};

export default CurrencySelectionOverlay;
