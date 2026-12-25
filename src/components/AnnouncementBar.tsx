import React from 'react';

export const AnnouncementBar: React.FC = () => {
  return (
    <aside aria-label="Announcement">
      {/* Mobile single-line announcement bar */}
      <div className="md:hidden bg-[#8C1C45] border-b border-[#6E1435] text-white text-xs font-medium py-1.5 px-3 text-center">
        <p className="truncate">
          Free delivery on selected orders · Code GIFTORA10 for 10% off
        </p>
      </div>

      {/* Desktop announcement bar */}
      <div className="hidden md:flex bg-[#8C1C45] border-b border-[#6E1435] text-white text-xs font-medium py-2 px-4 text-center tracking-wide items-center justify-center gap-2">
        <span>Make every moment magical | Free delivery on selected orders</span>
        <span className="hidden sm:inline text-white/55">·</span>
        <span className="hidden sm:inline text-[#F5D5DD] font-semibold underline decoration-[#E6C27A]/70 underline-offset-2 cursor-pointer">
          Use code GIFTORA10 for 10% off
        </span>
      </div>
    </aside>
  );
};
