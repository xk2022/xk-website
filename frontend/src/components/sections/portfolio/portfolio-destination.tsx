"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";

import { portfolioEntryFromHash, showcaseHubHref, showcaseLinkProps, showcaseNavigationLabel } from "@/config/portfolio-compatibility";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const snapshot = () => window.location.hash;
const serverSnapshot = () => "";

/** Only an existing legacy identity selects a destination; no automatic cross-site navigation. */
export function PortfolioDestination() {
  const hash = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const entry = portfolioEntryFromHash(hash);
  return (
    <a
      {...showcaseLinkProps(entry?.href ?? showcaseHubHref)}
      data-portfolio-showcase="true"
      aria-label={`${showcaseNavigationLabel}（另開新分頁）`}
      className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-md border border-current px-5 py-3 font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {showcaseNavigationLabel}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
    </a>
  );
}
