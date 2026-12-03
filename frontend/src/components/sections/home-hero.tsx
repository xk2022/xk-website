import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { InquiryButton } from "@/components/layout/inquiry-button";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { homepageHero } from "@/config/homepage";
import { inquiryAction } from "@/config/inquiry";

function DigitalNetwork() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 560 440" className="h-auto w-full" fill="none">
      <defs>
        <radialGradient id="modern-network-wash">
          <stop stopColor="#E5EFF8" />
          <stop offset="1" stopColor="#F8FAFC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="280" cy="220" rx="270" ry="210" fill="url(#modern-network-wash)" />
      <g stroke="#D3E0EB" strokeWidth="1.2">
        <circle cx="280" cy="220" r="145" strokeDasharray="3 9" />
        <path d="M65 134 168 84 280 220 410 100 503 174 454 305 280 220 170 350 65 134M168 84 410 100M170 350 454 305M95 265 280 220 503 174M95 265 170 350M410 100 454 305" />
      </g>
      <path d="M280 220 168 84M280 220 410 100M280 220 454 305M280 220 170 350M280 220 95 265" stroke="#8BAFCA" strokeWidth="1.5" />
      <g fill="#F8FAFC" stroke="#A7C0D5" strokeWidth="1.5">
        <circle cx="65" cy="134" r="5" /><circle cx="503" cy="174" r="6" />
        <circle cx="95" cy="265" r="7" /><circle cx="170" cy="350" r="9" />
      </g>
      <g fill="#3977A8">
        <circle cx="168" cy="84" r="9" /><circle cx="410" cy="100" r="10" /><circle cx="454" cy="305" r="9" />
      </g>
      <circle cx="280" cy="220" r="59" fill="#ECF3F9" stroke="#B9CDDE" />
      <circle cx="280" cy="220" r="43" fill="#173B63" />
      <path d="m263 220 17-17 17 17-17 17zM263 220h34M280 203v34" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}

export function HomeHero() {
  return (
    <Section aria-labelledby="home-title" className="overflow-hidden">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <p lang="en" className="type-caption mb-5 font-semibold tracking-widest text-secondary">
              DIGITAL SOLUTIONS PARTNER
            </p>
            <h1 id="home-title" lang="en" tabIndex={-1} className="type-h1 scroll-mt-6 text-primary">
              <span className="block">Digital Solutions.</span>
              <span className="block">Beyond Possibilities.</span>
            </h1>
            <p lang="en" className="type-body-lg mt-5 max-w-xl font-medium text-primary">
              Websites, Systems &amp; AI Solutions That Move Businesses Forward.
            </p>
            <p className="type-body mt-4 max-w-xl text-foreground">{homepageHero.description}</p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/modern#services">探索我們的服務 <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <InquiryButton variant="outline" descriptionId="home-inquiry-note" className="w-full sm:w-auto" />
            </div>
            <p id="home-inquiry-note" className="type-caption mt-3 max-w-xl text-foreground">{inquiryAction.description}</p>
          </div>
          <div className="mx-auto w-full max-w-xl"><DigitalNetwork /></div>
        </div>
        <ul aria-label="核心服務方向" className="mt-10 grid gap-3 border-t pt-5 sm:grid-cols-3 sm:gap-6 lg:mt-14">
          {homepageHero.serviceLabels.map((label) => (
            <li key={label} lang="en" className="type-caption font-medium tracking-wide text-primary sm:text-center">{label}</li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
