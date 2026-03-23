import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { throttle } from "@/lib/throttle-debounce";

interface UseCopyToClipboardOptions {
  onCopy?: (text: string) => void;
  onError?: (error: Error) => void;
  successDuration?: number;
  toastThrottleMs?: number;
}

interface UseCopyToClipboardReturn {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
  reset: () => void;
}

/**
 * Custom hook for copy-to-clipboard functionality
 * @param options - Configuration options
 * @returns Object with copy state and functions
 */
export function useCopyToClipboard(
  options: UseCopyToClipboardOptions = {}
): UseCopyToClipboardReturn {
  const [copied, setCopied] = useState(false);
  const {
    onCopy,
    onError,
    successDuration = 2000,
    toastThrottleMs = 3000,
  } = options;

  // 使用 useRef 保存 onCopy，避免 throttle 函数频繁重建
  const onCopyRef = useRef(onCopy);
  useEffect(() => {
    onCopyRef.current = onCopy;
  }, [onCopy]);

  // 使用节流：第一次复制立即触发 toast，后续在指定时间内忽略
  const throttledOnCopy = useMemo(
    () =>
      throttle(
        (text: string) => {
          onCopyRef.current?.(text);
        },
        toastThrottleMs,
        { leading: true, trailing: false }
      ),
    [toastThrottleMs]
  );

  useEffect(
    () => () => {
      throttledOnCopy.cancel();
    },
    [throttledOnCopy]
  );

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        // Try modern clipboard API first
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          throttledOnCopy(text);

          // Reset copied state after duration
          setTimeout(() => {
            setCopied(false);
          }, successDuration);

          return true;
        } else {
          // Fallback for older browsers or non-secure contexts
          const textArea = document.createElement("textarea");
          textArea.value = text;
          textArea.style.position = "fixed";
          textArea.style.left = "-999999px";
          textArea.style.top = "-999999px";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();

          const successful = document.execCommand("copy");
          document.body.removeChild(textArea);

          if (successful) {
            setCopied(true);
            throttledOnCopy(text);

            setTimeout(() => {
              setCopied(false);
            }, successDuration);

            return true;
          } else {
            throw new Error("Failed to copy text using execCommand");
          }
        }
      } catch (error) {
        console.error("Failed to copy text: ", error);
        onError?.(error as Error);
        return false;
      }
    },
    [throttledOnCopy, onError, successDuration]
  );

  const reset = useCallback(() => {
    setCopied(false);
  }, []);

  return {
    copied,
    copy,
    reset,
  };
}
