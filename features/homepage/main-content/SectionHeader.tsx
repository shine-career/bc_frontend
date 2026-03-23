import React, { memo } from "react";

type SectionHeaderProps = {
  icon: string;
  title: string;
  alt: string;
  count?: number;
  countLabel?: string;
};

const SectionHeader = memo<SectionHeaderProps>(
  ({ icon, title, alt, count, countLabel }) => (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-4.5 font-bold flex items-center text-white gap-2">
        <img className="grayscale" src={icon} alt={alt} />
        {title}
      </h2>
      {count && (
        <span className="font-bold flex items-center text-[14px] text-[#2283F6]">
          <span>
            {countLabel} {count}
          </span>
        </span>
      )}
    </div>
  )
);

SectionHeader.displayName = "SectionHeader";

export default SectionHeader;
