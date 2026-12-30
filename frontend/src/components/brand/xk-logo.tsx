import Image from "next/image";
import { cn } from "@/lib/utils";

export interface XkLogoProps {
  /** SVG height in CSS pixels; the original aspect ratio is preserved. */
  size?: number;
  variant?: "primary" | "white" | "monochrome";
  showWordmark?: boolean;
  className?: string;
  /** Hide the image when its surrounding link already has a visible label. */
  decorative?: boolean;
}

export function XkLogo({
  size = 96,
  variant = "primary",
  showWordmark = true,
  className,
  decorative = false,
}: XkLogoProps) {
  const white = variant === "white";
  const wordmark = white ? "/brand/v2/xk-logo-white.svg" : "/brand/v2/xk-logo-dark.svg";
  const symbol = white ? "/brand/v2/xk-logo-symbol.svg" : "/brand/v2/xk-logo-monogram.svg";

  return (
    <Image
      src={showWordmark ? wordmark : symbol}
      alt={decorative ? "" : "Xplore Kaleidoscope Logo"}
      width={showWordmark ? Math.round((size * 2198) / 480) : size}
      height={size}
      unoptimized
      className={cn("inline-block h-auto max-w-full shrink-0 align-middle", className)}
      aria-hidden={decorative ? true : undefined}
      data-variant={variant}
    />
  );
}
