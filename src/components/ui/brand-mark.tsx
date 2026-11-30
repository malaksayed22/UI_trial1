import { useId } from "react";
import { cn } from "@/lib/cn";

/** Brand colours, taken from the logo artwork. The mark is fixed-colour so it reads the same on any surface. */
const MARK_INK = "#08090b";
const MARK_SIGNAL = "#6f96ff";
const WORDMARK_SOFT = "#b9bfcc";

/** A white disc cut by a stepped trace path that ends in the decision node. */
export const BrandMark = ({ className }: { className?: string }) => {
  const clipId = useId();

  return (
    <svg aria-hidden viewBox="0 0 213 213" className={cn("size-8 shrink-0", className)}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="106.5" cy="106.5" r="106.5" />
        </clipPath>
      </defs>
      <circle cx="106.5" cy="106.5" r="106.5" fill="#fff" />
      <g clipPath={`url(#${clipId})`}>
        <path d="M-10 149.5H76.5V70.5H149.5" fill="none" stroke={MARK_INK} strokeWidth="23" />
        <circle cx="149.5" cy="67.5" r="36" fill={MARK_INK} />
      </g>
      <circle cx="149.5" cy="67.5" r="21.5" fill={MARK_SIGNAL} />
    </svg>
  );
};

/** "Trust" in the heavy weight, "Ops" light and soft, as in the logo lockup. */
export const BrandWordmark = ({ className }: { className?: string }) => (
  <span className={cn("font-semibold tracking-tight text-white", className)}>
    Trust
    <span className="font-light" style={{ color: WORDMARK_SOFT }}>
      Ops
    </span>
  </span>
);
