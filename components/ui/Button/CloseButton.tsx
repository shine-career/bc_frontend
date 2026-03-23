"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CloseButtonProps {
  onClick: () => void;
  className?: string;
}

const baseClass =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-white-4 bg-white-4 backdrop-blur-[32px] hover:bg-white-8 transition-colors cursor-pointer";

export default function CloseButton({ onClick, className }: CloseButtonProps) {
  return (
    <div
      onClick={onClick}
      className={cn(baseClass, className)}
      style={{
        boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
      }}
    >
      <span>
        <X size={16} className="text-casper" />
      </span>
    </div>
  );
}
