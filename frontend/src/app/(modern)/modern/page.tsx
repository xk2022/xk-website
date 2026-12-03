import type { Metadata } from "next";

import { HomeHero } from "@/components/sections/home-hero";
import { HomeIntroduction } from "@/components/sections/home-introduction";
import { HomeServices } from "@/components/sections/home-services";
import { getSeoPage } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(getSeoPage("/modern"), siteConfig);

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeServices />
      <HomeIntroduction />
    </>
  );
}
