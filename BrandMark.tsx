interface BrandMarkProps {
  onClick?: () => void;
  lightText?: boolean;
  compact?: boolean;
}

export function BrandMark({ onClick, lightText = false, compact = false }: BrandMarkProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B] shrink-0 cursor-pointer"
      aria-label="DREAM WEB Studio Home"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#0B291F] border border-[#C6A15B] shrink-0 shadow-sm">
        <span className="font-display text-sm font-semibold tracking-wider text-[#D8B56C]">
          DW
        </span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none whitespace-nowrap">
          <span
            className={`font-display text-sm sm:text-base font-semibold tracking-[0.14em] ${
              lightText ? 'text-[#F8F9F5]' : 'text-[#0B291F]'
            }`}
          >
            DREAM WEB
          </span>
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.28em] ${
              lightText ? 'text-[#D8B56C]' : 'text-[#52665C]'
            }`}
          >
            STUDIO
          </span>
        </span>
      )}
    </button>
  );
}
