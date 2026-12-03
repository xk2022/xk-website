import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ServiceRegistry, type ModernServiceSlug } from "@/config/service-registry";
import type { ServiceId } from "@/config/services";

import "./service-honeycomb.css";

type ServiceHoneycombProps = {
  currentSlug?: ModernServiceSlug;
  preserveLegacyAnchors?: boolean;
};

const compactTitles: Record<ServiceId, string> = {
  "website-development": "網站設計與開發",
  "java-enterprise": "Java 企業系統",
  "system-integration": "系統整合與資料",
  "ai-automation": "AI 與流程自動化",
  "cloud-infrastructure": "雲端與基礎架構",
};

/** Native links remain usable without JavaScript; the SVG draws each shared edge. */
export function ServiceHoneycomb({ currentSlug, preserveLegacyAnchors = false }: ServiceHoneycombProps) {
  return (
    <nav aria-label="五大服務導覽" data-service-honeycomb className="xksrv-honeycomb">
      <ol className="xksrv-cells">
        {ServiceRegistry.map((service, index) => {
          const isCurrent = currentSlug === service.slug;

          return (
            <li key={service.slug} className="xksrv-cell">
              <Link
                id={preserveLegacyAnchors ? service.serviceId : undefined}
                href={service.path}
                aria-current={isCurrent ? "page" : undefined}
                data-service-slug={service.slug}
                className="xksrv-link"
              >
                <svg aria-hidden="true" focusable="false" viewBox="0 0 200 173.205" className="xksrv-outline">
                  <polygon points="50,0 150,0 200,86.6025 150,173.205 50,173.205 0,86.6025" className="xksrv-shape" />
                  <polygon points="52.3,4 147.7,4 195.4,86.6025 147.7,169.205 52.3,169.205 4.6,86.6025" className="xksrv-inner-outline" />
                </svg>
                <span className="xksrv-content">
                  <span aria-hidden="true" className="xksrv-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="sr-only">{service.title}</span>
                  <span aria-hidden="true" className="xksrv-title">
                    <span className="xksrv-full-title">{service.title}</span>
                    <span className="xksrv-compact-title">{compactTitles[service.serviceId]}</span>
                  </span>
                  <span aria-hidden="true" lang="en" className="xksrv-english-title">{service.englishTitle}</span>
                  <span aria-hidden="true" className="xksrv-destination">
                    {isCurrent ? "目前服務" : "了解服務"}
                    <ArrowUpRight className="xksrv-arrow" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
