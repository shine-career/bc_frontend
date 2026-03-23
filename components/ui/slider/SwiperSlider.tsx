"use client";

import React, { useRef, useEffect, useCallback, memo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Swiper as SwiperType } from "swiper";
import { Autoplay, Pagination, Grid } from "swiper/modules";
import { debounce } from "@/lib/throttle-debounce";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/grid";

// Types
interface SwiperSliderProps {
  data: readonly any[] | any[];
  renderSlide: (item: any, index: number) => React.ReactNode;
  grid?: {};
  slidesPerView?: number | "auto";
  allowTouchMove?: boolean;
  spaceBetween?: number;
  autoplayDelay?: number;
  loop?: boolean;
  centeredSlides?: boolean;
  direction?: "horizontal" | "vertical";
  breakpoints?: {
    [key: number]: {
      slidesPerView: number;
      spaceBetween?: number;
      grid?: {};
    };
  };
  className?: string;
  slideClassName?: string;
  showProgressBars?: boolean;
  customPagination?: boolean;
  paginationRenderBullet?: (index: number, className: string) => string;
  navigationRef?: React.MutableRefObject<SwiperType | null>;
  onSlideChange?: (swiper: SwiperType) => void;
  onSwiper?: (swiper: SwiperType) => void;
  autoplay?: boolean;
  freeMode?: boolean;
  initialSlide?: number;
  carouselId?: string; // Identifier for this carousel instance
}

// 自定义比较函数，确保重要的 props 变化时组件能正确更新
const areEqual = (
  prevProps: SwiperSliderProps,
  nextProps: SwiperSliderProps
): boolean => {
  // 数据变化：比较数组引用和长度
  if (prevProps.data !== nextProps.data) {
    if (prevProps.data.length !== nextProps.data.length) {
      return false; // 数据长度变化，需要更新
    }
    // 如果引用不同但长度相同，检查内容是否有变化
    // 简单比较前几项以提升性能
    const itemsToCheck = Math.min(3, prevProps.data.length);
    for (let i = 0; i < itemsToCheck; i++) {
      if (prevProps.data[i] !== nextProps.data[i]) {
        return false; // 数据内容变化，需要更新
      }
    }
  }

  // renderSlide 函数变化，需要更新
  if (prevProps.renderSlide !== nextProps.renderSlide) {
    return false;
  }

  // initialSlide 变化，需要更新（影响初始显示位置）
  if (prevProps.initialSlide !== nextProps.initialSlide) {
    return false;
  }

  // onSlideChange 回调变化，需要更新（影响功能）
  if (prevProps.onSlideChange !== nextProps.onSlideChange) {
    return false;
  }

  // onSwiper 回调变化，需要更新（影响功能）
  if (prevProps.onSwiper !== nextProps.onSwiper) {
    return false;
  }

  // navigationRef 变化，需要更新
  if (prevProps.navigationRef !== nextProps.navigationRef) {
    return false;
  }

  // 其他配置项变化，需要更新
  if (
    prevProps.slidesPerView !== nextProps.slidesPerView ||
    prevProps.spaceBetween !== nextProps.spaceBetween ||
    prevProps.autoplayDelay !== nextProps.autoplayDelay ||
    prevProps.loop !== nextProps.loop ||
    prevProps.centeredSlides !== nextProps.centeredSlides ||
    prevProps.direction !== nextProps.direction ||
    prevProps.allowTouchMove !== nextProps.allowTouchMove ||
    prevProps.autoplay !== nextProps.autoplay ||
    prevProps.freeMode !== nextProps.freeMode ||
    prevProps.showProgressBars !== nextProps.showProgressBars ||
    prevProps.customPagination !== nextProps.customPagination ||
    prevProps.carouselId !== nextProps.carouselId ||
    prevProps.className !== nextProps.className ||
    prevProps.slideClassName !== nextProps.slideClassName
  ) {
    return false;
  }

  // breakpoints 对象深度比较（简单比较引用）
  if (prevProps.breakpoints !== nextProps.breakpoints) {
    // 如果引用不同，进行浅比较
    if (
      prevProps.breakpoints &&
      nextProps.breakpoints &&
      JSON.stringify(prevProps.breakpoints) !==
        JSON.stringify(nextProps.breakpoints)
    ) {
      return false;
    }
    if (!prevProps.breakpoints !== !nextProps.breakpoints) {
      return false; // 一个存在一个不存在
    }
  }

  // grid 对象比较
  if (prevProps.grid !== nextProps.grid) {
    if (
      prevProps.grid &&
      nextProps.grid &&
      JSON.stringify(prevProps.grid) !== JSON.stringify(nextProps.grid)
    ) {
      return false;
    }
    if (!prevProps.grid !== !nextProps.grid) {
      return false;
    }
  }

  // paginationRenderBullet 函数变化
  if (prevProps.paginationRenderBullet !== nextProps.paginationRenderBullet) {
    return false;
  }

  // 所有检查通过，可以使用缓存
  return true;
};

const SwiperSlider: React.FC<SwiperSliderProps> = ({
  data,
  renderSlide,
  grid = {},
  allowTouchMove = true,
  slidesPerView = 3.2,
  spaceBetween = 20,
  autoplayDelay = 3000,
  loop = true,
  centeredSlides = false,
  direction = "horizontal",
  breakpoints,
  className = "",
  slideClassName = "",
  showProgressBars = false,
  customPagination = false,
  paginationRenderBullet,
  navigationRef,
  onSlideChange,
  onSwiper,
  autoplay = true,
  freeMode = false,
  initialSlide = 0,
  carouselId,
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const progressRefs = useRef<HTMLDivElement[]>([]);
  const progressInitialized = useRef(false);
  const lastActiveIndex = useRef<number>(0);
  const isResizing = useRef(false);
  const slideChangeHandlerRef = useRef<(() => void) | null>(null);

  // Memoize the updateProgress function to prevent unnecessary re-renders
  const updateProgress = useCallback(
    (swiper: SwiperType) => {
      if (!swiper || !swiper.pagination || !swiper.pagination.el) return;

      const activeIndex = swiper.realIndex ?? swiper.activeIndex;

      // Store the last active index for resize handling
      lastActiveIndex.current = activeIndex;

      // Only update if we have progress refs and they're valid
      if (progressRefs.current.length === 0) {
        // Try to re-attach progress refs if they're missing
        const bullets = swiper.pagination.el.querySelectorAll<HTMLSpanElement>(
          ".swiper-pagination-bullet .progress-bar"
        );
        progressRefs.current = Array.from(bullets) as HTMLDivElement[];
      }

      progressRefs.current.forEach((bar, index) => {
        if (!bar || !bar.style) return;

        if (index < activeIndex) {
          bar.style.transition = "none";
          bar.style.width = "100%"; // past slides full blue
        } else if (index === activeIndex) {
          bar.style.transition = `width ${autoplayDelay}ms linear`;
          bar.style.width = "100%"; // animate current
        } else {
          bar.style.transition = "none";
          bar.style.width = "0%"; // future slides empty
        }
      });
    },
    [autoplayDelay]
  );

  // Determine if grid has multiple rows. Loop mode is incompatible with multi-row Grid in Swiper.
  const isMultiRowGrid = Boolean((grid as any)?.rows && (grid as any).rows > 1);
  const effectiveLoop = isMultiRowGrid ? false : loop;

  // Swiper initialization
  const handleSwiper = useCallback(
    (swiper: SwiperType) => {
      // 清理之前的事件监听器（如果存在）
      if (swiperRef.current && slideChangeHandlerRef.current) {
        swiperRef.current.off("slideChange", slideChangeHandlerRef.current);
      }

      swiperRef.current = swiper;
      if (navigationRef) navigationRef.current = swiper;

      // Initialize progress bars after a short delay to ensure DOM is ready
      if (showProgressBars && customPagination) {
        setTimeout(() => {
          updateProgress(swiper);
        }, 100);
      }

      // Add event listener for slide change to ensure progress bars are always in sync
      if (showProgressBars && customPagination) {
        const slideChangeHandler = () => {
          // Small delay to ensure DOM is updated
          setTimeout(() => {
            updateProgress(swiper);
          }, 10);
        };
        slideChangeHandlerRef.current = slideChangeHandler;
        swiper.on("slideChange", slideChangeHandler);
      }

      if (onSwiper) onSwiper(swiper);
    },
    [
      navigationRef,
      showProgressBars,
      customPagination,
      updateProgress,
      onSwiper,
    ]
  );

  // 清理事件监听器
  useEffect(() => {
    return () => {
      if (swiperRef.current && slideChangeHandlerRef.current) {
        swiperRef.current.off("slideChange", slideChangeHandlerRef.current);
        slideChangeHandlerRef.current = null;
      }
    };
  }, []);

  // Slide change - memoized to prevent unnecessary re-renders
  const handleSlideChange = useCallback(
    (swiper: SwiperType) => {
      if (showProgressBars) updateProgress(swiper);
      if (onSlideChange) onSlideChange(swiper);
    },
    [showProgressBars, updateProgress, onSlideChange]
  );

  // Default pagination render bullet
  const defaultPaginationRenderBullet = (index: number, className: string) => {
    return `
      <span class="${className} relative w-12 h-1.5 bg-gray-300 rounded overflow-hidden">
        <span class="progress-bar absolute rounded-full left-0 top-0 h-full w-0 bg-blue-500"></span>
      </span>
    `;
  };

  // Function to restore progress state after resize
  const restoreProgressState = useCallback(() => {
    if (!swiperRef.current || !customPagination) return;

    // Re-attach progress refs after resize
    const bullets =
      swiperRef.current.pagination.el.querySelectorAll<HTMLSpanElement>(
        ".swiper-pagination-bullet .progress-bar"
      );
    progressRefs.current = Array.from(bullets) as HTMLDivElement[];

    // Restore progress state based on last known active index
    const activeIndex = lastActiveIndex.current;

    progressRefs.current.forEach((bar, index) => {
      if (!bar || !bar.style) return;

      if (index < activeIndex) {
        bar.style.transition = "none";
        bar.style.width = "100%"; // past slides full blue
      } else if (index === activeIndex) {
        bar.style.transition = `width ${autoplayDelay}ms linear`;
        bar.style.width = "100%"; // animate current
      } else {
        bar.style.transition = "none";
        bar.style.width = "0%"; // future slides empty
      }
    });
  }, [autoplayDelay, customPagination]);

  // Attach progress refs after mount - only run once when component mounts
  useEffect(() => {
    if (!customPagination || !swiperRef.current || progressInitialized.current)
      return;

    const bullets =
      swiperRef.current.pagination.el.querySelectorAll<HTMLSpanElement>(
        ".swiper-pagination-bullet .progress-bar"
      );
    progressRefs.current = Array.from(bullets) as HTMLDivElement[];
    progressInitialized.current = true;
    updateProgress(swiperRef.current);

    // Cleanup function to reset progress initialization
    return () => {
      progressInitialized.current = false;
    };
  }, [customPagination, updateProgress]); // 添加 updateProgress 到依赖项

  // Handle resize events to restore progress state
  useEffect(() => {
    if (!customPagination || !showProgressBars) return;

    // 使用防抖函数优化 resize 事件处理
    const debouncedRestoreProgress = debounce(() => {
      if (isResizing.current) return;
      isResizing.current = true;
      restoreProgressState();
      isResizing.current = false;
    }, 150);

    const handleResize = () => {
      debouncedRestoreProgress();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      debouncedRestoreProgress.cancel();
    };
  }, [customPagination, showProgressBars, restoreProgressState]);

  // Monitor pagination element changes and restore progress state
  useEffect(() => {
    if (!customPagination || !showProgressBars || !swiperRef.current) return;

    const swiper = swiperRef.current;
    if (!swiper.pagination || !swiper.pagination.el) return;

    // Create a mutation observer to watch for pagination changes
    const observer = new MutationObserver((mutations) => {
      let shouldRestore = false;

      mutations.forEach((mutation) => {
        if (
          mutation.type === "childList" &&
          mutation.target === swiper.pagination.el
        ) {
          shouldRestore = true;
        }
      });

      if (shouldRestore) {
        // Small delay to ensure DOM is updated
        setTimeout(() => {
          restoreProgressState();
        }, 50);
      }
    });

    // Start observing
    observer.observe(swiper.pagination.el, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
    };
  }, [customPagination, showProgressBars, restoreProgressState]);

  return (
    <Swiper
      modules={[Autoplay, Pagination, Grid]}
      direction={direction}
      grid={grid}
      allowTouchMove={allowTouchMove}
      slidesPerView={slidesPerView}
      spaceBetween={spaceBetween}
      loop={effectiveLoop}
      centeredSlides={centeredSlides}
      autoplay={
        autoplay ? { delay: autoplayDelay, disableOnInteraction: false } : false
      }
      breakpoints={breakpoints}
      freeMode={freeMode}
      watchSlidesProgress={true}
      watchOverflow={true}
      initialSlide={initialSlide}
      pagination={
        customPagination
          ? {
              clickable: true,
              renderBullet:
                paginationRenderBullet || defaultPaginationRenderBullet,
            }
          : false
      }
      onSwiper={handleSwiper}
      onSlideChange={handleSlideChange}
      className={className}
    >
      {data.map((item, index) => {
        // 生成唯一的 key，确保每个 slide 都有唯一的标识符
        // 组合 carouselId 和 index 确保跨不同 carousel 的唯一性
        // 如果 item 有 id，也包含在内以帮助 React 识别
        let itemKey: string | number;

        // 构建基础标识符
        const baseIdentifier = carouselId
          ? `${carouselId}-${index}`
          : `slide-${index}`;

        if (typeof item === "object" && item !== null) {
          // 尝试获取 item 的唯一标识符
          const itemId =
            "id" in item && item.id != null
              ? String(item.id)
              : "key" in item && item.key != null
                ? String(item.key)
                : null;

          // 组合 baseIdentifier 和 itemId 确保唯一性
          // 即使多个 item 有相同的 id，通过 index 也能保证唯一
          itemKey = itemId ? `${baseIdentifier}-${itemId}` : baseIdentifier;
        } else {
          // 非对象类型，使用 baseIdentifier
          itemKey = baseIdentifier;
        }

        return (
          <SwiperSlide key={itemKey} className={slideClassName}>
            {renderSlide(item, index)}
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
};

// 使用 memo 缓存组件，使用自定义比较函数确保正确更新
export default memo(SwiperSlider, areEqual);
