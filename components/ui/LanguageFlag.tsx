/**
 * 语言国旗组件
 * 显示不同语言的国旗图标
 */

import React, { memo } from "react";

interface LanguageFlagProps {
  code: string;
  name: string;
}

/**
 * 语言国旗组件
 * 使用 React.memo 优化性能，避免不必要的重渲染
 */
const LanguageFlag: React.FC<LanguageFlagProps> = memo(({ code, name }) => {
  switch (code) {
    case "de":
      return (
        <svg
          width="24"
          height="18"
          viewBox="0 0 24 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_de)">
            <path d="M0 12H24V18H0V12Z" fill="#FFCE00" />
            <path d="M0 0H24V6H0V0Z" fill="black" />
            <path d="M0 6H24V12H0V6Z" fill="#DD0000" />
          </g>
          <defs>
            <clipPath id="clip0_de">
              <rect width="24" height="18" rx="4" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    case "pl":
      return (
        <svg
          width="24"
          height="18"
          viewBox="0 0 24 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_pl)">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M24 18H0V0H24V18Z"
              fill="white"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M24 18H0V9H24V18Z"
              fill="#DC143C"
            />
          </g>
          <defs>
            <clipPath id="clip0_pl">
              <rect width="24" height="18" rx="4" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    case "pt":
      return (
        <img
          src="/images/logo.svg"
          alt="Portugal flag"
          className="w-6 h-[18px] aspect-[4/3] rounded"
        />
      );
    case "ua":
      return (
        <svg
          width="24"
          height="18"
          viewBox="0 0 24 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_ua)">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0 0H24V18H0V0Z"
              fill="#FFD700"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0 0H24V9H0V0Z"
              fill="#0057B8"
            />
          </g>
          <defs>
            <clipPath id="clip0_ua">
              <rect width="24" height="18" rx="4" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    case "es":
      return (
        <img
          src="/images/logo.svg"
          alt="Spain flag"
          className="w-6 h-[18px] aspect-[4/3]"
        />
      );
    case "br":
      return (
        <img
          src="/images/logo.svg"
          alt="Brazil flag"
          className="w-6 h-[18px] aspect-[4/3] rounded"
        />
      );
    case "zh":
      return (
        <svg
          width="24"
          height="18"
          viewBox="0 0 24 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_cn)">
            <path d="M0 0H24V18H0V0Z" fill="#EE1C25" />
            <path
              d="M2.87979 6.65999L4.49977 1.79999L6.11975 6.65999L1.7998 3.68999H7.19974L2.87979 6.65999Z"
              fill="#FFFF00"
            />
            <path
              d="M9.90673 1.89314L8.23956 2.26259L9.35162 0.966717L9.24255 2.71079L8.31738 1.16676L9.90673 1.89314Z"
              fill="#FFFF00"
            />
            <path
              d="M11.5891 4.02553L9.90917 3.71947L11.4368 2.95633L10.6598 4.5216L10.4059 2.7396L11.5891 4.02553Z"
              fill="#FFFF00"
            />
            <path
              d="M11.344 7.01717L9.93497 6.05254L11.641 5.9788L10.2932 7.09108L10.7881 5.36046L11.344 7.01717Z"
              fill="#FFFF00"
            />
            <path
              d="M9.22497 8.97153L8.29782 7.53753L9.89993 8.12843L8.22715 8.63384L9.35209 7.22868L9.22497 8.97153Z"
              fill="#FFFF00"
            />
          </g>
          <defs>
            <clipPath id="clip0_cn">
              <rect width="24" height="18" rx="4" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    case "fr":
      return (
        <svg
          width="24"
          height="18"
          viewBox="0 0 24 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g clipPath="url(#clip0_fr)">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0 0H24V18H0V0Z"
              fill="white"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0 0H7.99875V18H0V0Z"
              fill="#002654"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M16.001 0H23.9997V18H16.001V0Z"
              fill="#CE1126"
            />
          </g>
          <defs>
            <clipPath id="clip0_fr">
              <rect width="24" height="18" rx="4" fill="white" />
            </clipPath>
          </defs>
        </svg>
      );
    default:
      return <span className="text-lg">{name.slice(0, 2)}</span>;
  }
});

LanguageFlag.displayName = "LanguageFlag";

export default LanguageFlag;
