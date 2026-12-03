import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { InquiryButton } from "@/components/layout/inquiry-button";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { inquiryAction } from "@/config/inquiry";

function DigitalNetwork() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 560 440" className="h-auto w-full" fill="none">
      <g stroke="#B4C8D8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M250 52 190 145H94L158 265 240 364H336L410 252 466 160H366L310 52Z" />
        <path d="M190 145 280 218 366 160M158 265 280 218 410 252M280 218 240 364M280 218 336 364" strokeDasharray="5 8" />
        <path d="M250 52H310M190 145H94M366 160H466M240 364H336" stroke="#3478B9" strokeWidth="2" />
      </g>
      <g fill="#3478B9">
        <circle cx="250" cy="52" r="6" /><circle cx="310" cy="52" r="5" />
        <circle cx="94" cy="145" r="5" /><circle cx="190" cy="145" r="7" />
        <circle cx="158" cy="265" r="4" /><circle cx="240" cy="364" r="6" />
        <circle cx="336" cy="364" r="5" /><circle cx="410" cy="252" r="6" />
        <circle cx="366" cy="160" r="7" /><circle cx="466" cy="160" r="4" />
        <circle cx="280" cy="218" r="9" />
      </g>
    </svg>
  );
}

export function HomeHero() {
  return (
    <Section aria-labelledby="home-title" className="overflow-hidden">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <p lang="en" className="type-caption mb-5 font-semibold tracking-widest text-[#285F94]">
              XPLORE KALEIDOSCOPE<br />DIGITAL SOLUTIONS
            </p>
            <h1 id="home-title" tabIndex={-1} className="type-h1 scroll-mt-6 text-[#142C4C]">
              <span className="block">探索數位可能，</span>
              <span className="block">創造無限價值。</span>
            </h1>
            <p lang="en" className="type-body-lg mt-4 max-w-xl font-medium text-[#285F94]">
              Digital Solutions. Beyond Possibilities.
            </p>
            <p className="type-body-lg mt-5 max-w-xl font-medium text-primary">整合網站、企業系統與 AI 技術，打造更具價值的數位解決方案。</p>
            <p className="type-body mt-3 max-w-xl text-foreground">從品牌網站、客製化系統到 AI 智能應用，我們結合創意思維與技術實力，協助企業實現想法、優化流程，開創更多可能。</p>
            <div id="contact" className="mt-8 flex scroll-mt-4 flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/modern#services">探索核心服務 <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <InquiryButton label="洽詢專案" variant="outline" descriptionId="home-inquiry-note" className="w-full sm:w-auto" />
            </div>
            <p id="home-inquiry-note" className="type-caption mt-3 max-w-xl text-foreground">{inquiryAction.description}</p>
          </div>
          <div className="mx-auto w-full max-w-xl"><DigitalNetwork /></div>
        </div>
        <ul aria-label="核心服務方向" className="mt-10 grid gap-3 border-t pt-5 sm:grid-cols-3 sm:gap-6 lg:mt-14">
          {["Website Development", "Enterprise Systems", "AI Solutions"].map((label) => (
            <li key={label} lang="en" className="type-caption font-medium tracking-wide text-primary sm:text-center">{label}</li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
