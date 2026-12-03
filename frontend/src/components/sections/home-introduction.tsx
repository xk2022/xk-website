import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";

export function HomeIntroduction() {
  return (
    <Section id="about" aria-labelledby="about-title" className="scroll-mt-8">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div id="why-xk">
            <p lang="en" className="type-caption mb-4 font-semibold tracking-widest text-secondary">DESIGN PHILOSOPHY</p>
            <h2 id="about-title" className="type-h2 text-primary">設計理念</h2>
            <p className="type-body-lg mt-4 max-w-md font-medium text-primary">以不同視角，看見更多可能。</p>
          </div>
          <div id="brand" className="type-body space-y-5 text-muted-foreground">
            <p className="type-body-lg text-foreground">如同萬花筒，每一次轉動都能帶來新的視角。Xplore Kaleidoscope 以開放思維連結設計與技術，從企業真實需求出發，探索適合的數位解決方案。</p>
            <p>我們重視清晰的體驗、可靠的系統與長期可維護性，讓創新回到實際價值，讓每一次數位改變都有明確的方向。</p>
          </div>
        </div>
        <ul aria-label="設計原則" className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            ["01", "以人為本", "讓資訊清楚、操作直覺，回應真實使用情境。"],
            ["02", "整合思維", "連結品牌、流程與技術，建立一致的數位體驗。"],
            ["03", "持續演進", "兼顧品質、維護與擴充，為未來的改變保留空間。"],
          ].map(([number, title, description]) => (
            <li key={number} className="min-w-0 space-y-3 border-t pt-5">
              <p lang="en" className="type-caption font-semibold text-secondary">{number}</p>
              <h3 className="type-h3 text-primary">{title}</h3>
              <p className="type-body-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
        <nav aria-label="延伸了解" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4">
          {[
            { id: "technologies", href: "/about#capabilities", label: "認識 XK 與技術能力" },
            { id: "solutions", href: "/solutions", label: "探索解決方案" },
          ].map(({ id, href, label }) => (
            <Link key={id} id={id} href={href} className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-secondary hover:underline">
              {label}<ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ))}
          <a id="featured-websites" {...crossSiteLinkProps(showcaseRootHref)} aria-label="作品展示中心｜Showcase（外站，新分頁）" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-secondary hover:underline">
            作品展示中心｜Showcase<ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </nav>
      </Container>
    </Section>
  );
}
