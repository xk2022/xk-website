import type { MouseEventHandler } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { verifiedContactChannels } from "@/config/contact";
import { getInquiryAction, inquiryAction } from "@/config/inquiry";

type InquiryButtonProps = {
  size?: "sm" | "lg";
  variant?: ButtonProps["variant"];
  className?: string;
  descriptionId?: string;
  context?: string;
  label?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export function InquiryButton({ size = "lg", variant, className, descriptionId, context, label: customLabel, onClick }: InquiryButtonProps) {
  const action = context ? getInquiryAction(verifiedContactChannels, context) : inquiryAction;
  const label = action.state !== "preparation" ? customLabel ?? (context ? "詢問方案" : action.label) : action.label;
  const props = {
    href: action.href,
    "aria-label": context && action.state !== "preparation" ? `${label}：${context}` : undefined,
    "aria-describedby": descriptionId,
    "data-inquiry-state": action.state,
    "data-inquiry-context": context,
    onClick,
  };
  const content = <>{label}<ArrowUpRight aria-hidden="true" /></>;

  return (
    <Button asChild size={size} variant={variant} className={className}>
      {action.state === "direct"
        ? <a {...props}>{content}</a>
        : <Link {...props}>{content}</Link>}
    </Button>
  );
}
