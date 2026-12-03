import type { Metadata } from "next";

import { AboutHero } from "@/components/sections/about/about-hero";
import { AboutStory, AboutDirection, AboutValues, AboutExpertise, AboutHowWeWork, AboutProcess, AboutConnect } from "@/components/sections/about/about-modern";
import { getSeoPage } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(getSeoPage("/about"), siteConfig);

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutDirection />
      <AboutValues />
      <AboutExpertise />
      <AboutHowWeWork />
      <AboutProcess />
      <AboutConnect />
    </>
  );
}
