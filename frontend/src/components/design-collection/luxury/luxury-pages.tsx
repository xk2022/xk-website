import "server-only";

import websiteCopy from "@/config/content/website-copy.json" with { type: "json" };
import { getDesignContent, getHomeFeaturedCases, getSolutionCaseRelations } from "@/lib/design-collection/content";
import { crossSiteLinkProps, showcaseRootHref } from "@/lib/design-collection/cross-site-navigation";
import { luxuryHref, luxuryPageHref } from "./luxury-links";
import { LuxuryBadge, LuxuryDisclosure, LuxuryHero, LuxuryLink, LuxurySection } from "./luxury-ui";
import { LuxuryChapterLinks, LuxuryCooperation, LuxuryFeaturedCaseWork, LuxuryInquiry, LuxuryServiceLinks, LuxuryServicePlans, LuxuryTextList, LuxuryWebsiteWork } from "./luxury-content-shared";

export { LuxuryTechnicalProject, LuxuryBrandShowcase } from "./luxury-content-details";

export function LuxuryHome() {
  const { home, services, site, contact } = getDesignContent();
  const { legacy, additional } = getHomeFeaturedCases();
  return <div className="lx-pages" data-deferred-sections>
    <LuxuryHero title={home.hero.title} description={home.hero.description} eyebrow={home.hero.eyebrow}>
      <div className="lx-actions">
        <LuxuryInquiry describedBy="home-inquiry-note" />
      </div>
      <p id="home-inquiry-note" className="lx-note">{contact.action.description}</p>
      <LuxuryChapterLinks items={[{ href: "/modern#services", label: "探索我們的服務" }]} />
      <LuxuryLink {...crossSiteLinkProps(showcaseRootHref)} aria-label="作品展示中心｜Showcase（外站，新分頁）">作品展示中心｜Showcase</LuxuryLink>
      <p className="lx-note">{home.hero.portfolioNote}</p>
      <p lang="en">{site.tagline}</p>
      <p lang="en">{site.slogan}</p>
      <ul className="lx-index">{home.hero.serviceLabels.map((label) => <li key={label}>{label}</li>)}</ul>
      <p className="lx-note">從數位入口到企業系統，以整合思維連結每個技術環節。</p>
    </LuxuryHero>

    <LuxurySection id="about" title={websiteCopy.home.introduction.title} eyebrow={websiteCopy.home.introduction.eyebrow}>
      <div id="brand" className="lx-reading lx-stack">
        <p>{websiteCopy.home.introduction.paragraphs[0]}</p>
        <p>{websiteCopy.home.introduction.paragraphs[1]}</p>
      </div>
    </LuxurySection>

    <LuxurySection id="services" title={websiteCopy.home.services.title} eyebrow={websiteCopy.home.services.eyebrow} description={websiteCopy.home.services.description}>
      <div className="lx-stack">{home.services.map((service) => <article key={service.id} id={`service-${service.anchor}`} className="lx-story lx-stack">
        <p lang="en">{service.id} · {service.englishName}</p>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <LuxuryDisclosure title={`${service.name}：需求與${websiteCopy.home.services.labels.deliverables}`}>
          <dl className="lx-definition">
            <div>
              <dt>{websiteCopy.home.services.labels.need}</dt>
              <dd>{service.need}</dd>
            </div>
            <div>
              <dt>{websiteCopy.home.services.labels.solution}</dt>
              <dd>{service.description}</dd>
            </div>
            <div>
              <dt>{websiteCopy.home.services.labels.deliverables}</dt>
              <dd>{service.plannedDeliverables}</dd>
            </div>
          </dl>
        </LuxuryDisclosure>
        <LuxuryLink href={luxuryPageHref("services", service.serviceId)}>{service.learnMoreLabel}</LuxuryLink>
      </article>)}</div>
      <div className="lx-actions">
        <LuxuryLink href={luxuryPageHref("services")}>{websiteCopy.home.services.labels.more}</LuxuryLink>
      </div>
    </LuxurySection>
    <LuxuryServicePlans />

    <LuxurySection id="featured-websites" title={websiteCopy.home.featuredWebsites.title} eyebrow={websiteCopy.home.featuredWebsites.eyebrow} description={websiteCopy.home.featuredWebsites.description}>
      <div className="lx-stack">
        {legacy.map((showcase) => <LuxuryWebsiteWork key={showcase.id} showcase={showcase} homeSummary />)}
        {additional.map((entry) => <LuxuryFeaturedCaseWork key={entry.caseId} entry={entry} homeSummary />)}
      </div>
      <div className="lx-actions">
        <LuxuryLink {...crossSiteLinkProps(showcaseRootHref)} aria-label="作品展示中心｜Showcase（外站，新分頁）">作品展示中心｜Showcase</LuxuryLink>
      </div>
      <p className="lx-note">{websiteCopy.portfolio.crossSite.externalNote}</p>
    </LuxurySection>

    <LuxurySection id="technologies" title={websiteCopy.home.technologies.title} eyebrow={websiteCopy.home.technologies.eyebrow} description={websiteCopy.home.technologies.description}>
      <div className="lx-grid">{home.technologyGroups.map((group) => <article key={group.name} className="lx-story lx-stack">
        <h3 lang="en">{group.name}</h3>
        <p>{group.description}</p>
        <LuxuryTextList items={group.items} />
      </article>)}</div>
      <p className="lx-note">{websiteCopy.home.technologies.note}</p>
    </LuxurySection>
    <LuxurySection id="why-xk" title={websiteCopy.home.whyXk.title} eyebrow={websiteCopy.home.whyXk.eyebrow} description={websiteCopy.home.whyXk.description}>
      <div className="lx-grid">{home.valuePropositions.map((value) => <article key={value.englishName} className="lx-story">
        <h3>{value.title}</h3>
        <p lang="en">{value.englishName}</p>
        <p>{value.description}</p>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="solutions" title={websiteCopy.home.solutions.title} eyebrow={websiteCopy.home.solutions.eyebrow} description={websiteCopy.home.solutions.description}>
      <div className="lx-stack">{home.solutionDirections.map((direction) => <article key={direction.solutionId} className="lx-story lx-stack">
        <h3>{direction.title}</h3>
        <p lang="en">{direction.englishName}</p>
        <p>{direction.description}</p>
        <LuxuryLink href={luxuryHref(direction.href)}>{websiteCopy.home.solutions.details}</LuxuryLink>
      </article>)}</div>
      <div className="lx-actions">
        <LuxuryLink href={luxuryPageHref("solutions")}>{websiteCopy.home.solutions.more}</LuxuryLink>
      </div>
    </LuxurySection>

    <LuxurySection id="home-cooperation" title={services.page.process.title} description={services.page.process.description} eyebrow="WORKING TOGETHER">
      <LuxuryCooperation steps={services.process} />
    </LuxurySection>
    <LuxurySection id="contact" title={websiteCopy.home.contact.title} eyebrow={websiteCopy.home.contact.eyebrow} description={websiteCopy.home.contact.description}>
      <div className="lx-contact-panel lx-stack">
        <h3>{contact.action.state === "preparation" ? websiteCopy.home.contact.labels.preparation : websiteCopy.home.contact.labels.inquiry}</h3>
        <p id="contact-inquiry-note">{contact.action.description}</p>
        <div className="lx-actions">
          <LuxuryInquiry describedBy="contact-inquiry-note" />
          <LuxuryLink href={luxuryPageHref("contact")}>{websiteCopy.home.contact.labels.contact}</LuxuryLink>
        </div>
      </div>
    </LuxurySection>
  </div>;
}

export function LuxuryAbout() {
  const { about, site } = getDesignContent();
  const { page } = about;
  return <div className="lx-pages">
    <LuxuryHero title={page.titleLines.join("")} description={page.description} eyebrow={websiteCopy.about.hero.eyebrow}>
      <p lang="en">{site.slogan}</p>
      <p lang="en">{site.tagline}</p>
      <div className="lx-actions">
        <LuxuryLink href="#who-we-are" variant="button">認識我們</LuxuryLink>
      </div>
    </LuxuryHero>
    <LuxurySection id="who-we-are" title={websiteCopy.about.whoWeAre.title} eyebrow={websiteCopy.about.whoWeAre.eyebrow} description={page.whoWeAre.introduction}>
      <div className="lx-reading lx-stack">
        <p>{page.whoWeAre.description}</p>
        <p className="lx-note">{page.whoWeAre.operatingModel}</p>
        <h3>{websiteCopy.about.whoWeAre.priorities}</h3>
        <LuxuryTextList items={page.whoWeAre.priorities} />
      </div>
    </LuxurySection>
    <LuxurySection id="mission" title={websiteCopy.about.mission.title} eyebrow={websiteCopy.about.mission.eyebrow} description={page.mission.statement}>
      <p className="lx-reading">{page.mission.description}</p>
      <div className="lx-grid">{page.mission.pillars.map((pillar) => <article key={pillar.title} className="lx-story">
        <h3>{pillar.title}</h3>
        <p>{pillar.description}</p>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="vision" title={websiteCopy.about.vision.title} eyebrow={websiteCopy.about.vision.eyebrow} description={page.vision.statement}>
      <div className="lx-reading">
        <h3>{websiteCopy.about.vision.directions}</h3>
        <LuxuryTextList items={page.vision.directions} />
        <p className="lx-note">{websiteCopy.about.vision.note}</p>
      </div>
    </LuxurySection>
    <LuxurySection id="capabilities" title={websiteCopy.about.capabilities.title} eyebrow={websiteCopy.about.capabilities.eyebrow} description={websiteCopy.about.capabilities.description}>
      <div className="lx-stack">{about.capabilities.map((capability) => <article key={capability.id} className="lx-story lx-stack">
        <h3>{capability.title}</h3>
        <p lang="en">{capability.name}</p>
        <LuxuryTextList items={capability.items} />
      </article>)}</div>
      <p className="lx-note">{websiteCopy.about.capabilities.note}</p>
    </LuxurySection>
    <LuxurySection id="approach" title={websiteCopy.about.approach.title} eyebrow={websiteCopy.about.approach.eyebrow} description={websiteCopy.about.approach.description}>
      <LuxuryCooperation steps={about.approach} />
    </LuxurySection>
    <LuxurySection id="founder" title={page.engineeringApproach.title} eyebrow={page.engineeringApproach.eyebrow} description={page.engineeringApproach.introduction}>
      <div className="lx-reading lx-stack">
        <p>{page.engineeringApproach.description}</p>
        <h3>{websiteCopy.about.founder.focus}</h3>
        <LuxuryTextList items={about.founder.focusAreas} />
      </div>
    </LuxurySection>
    <LuxurySection id="commitment" title={websiteCopy.about.commitment.title} eyebrow={websiteCopy.about.commitment.eyebrow} description={websiteCopy.about.commitment.description}>
      <div className="lx-grid">{about.commitments.map((commitment) => <article key={commitment.name} className="lx-story">
        <h3>{commitment.title}</h3>
        <p lang="en">{commitment.name}</p>
        <p>{commitment.description}</p>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="about-next-step" title={websiteCopy.about.nextStep.title} eyebrow={websiteCopy.about.nextStep.eyebrow} description={websiteCopy.about.nextStep.description}>
      <div className="lx-contact-panel lx-actions">
        <LuxuryLink href={luxuryPageHref("home", "services")} variant="button">了解服務</LuxuryLink>
        <LuxuryLink href={luxuryPageHref("home", "contact")}>聯絡 XK</LuxuryLink>
        <LuxuryInquiry />
      </div>
    </LuxurySection>
  </div>;
}

export function LuxuryServices() {
  const { services, site } = getDesignContent();
  const { page } = services;
  return <div className="lx-pages">
    <LuxuryHero title={page.hero.titleLines.join("")} description={page.hero.description} eyebrow={page.hero.englishTitle}>
      <p lang="en">{site.tagline}</p>
      <p lang="en">Web · Java · AI</p>
      <p lang="en">{site.slogan}</p>
      <div className="lx-actions">
        <LuxuryLink href={luxuryHref(page.hero.primaryCta.href)} variant="button">{page.hero.primaryCta.label}</LuxuryLink>
        <LuxuryLink href={luxuryPageHref("quotation")}>立即試算方案</LuxuryLink>
        <LuxuryLink href={luxuryHref(page.hero.secondaryCta.href)}>{page.hero.secondaryCta.label}</LuxuryLink>
      </div>
    </LuxuryHero>
    <LuxurySection id="service-overview" title={page.overview.title} description={page.overview.description} eyebrow="OUR SERVICES">
      <div className="lx-stack">{services.categories.map((service) => <article key={service.id} className="lx-story">
        <h3>{service.title}</h3>
        <p lang="en">{service.englishTitle}</p>
        <p>{service.summary}</p>
        <LuxuryLink href={`#${service.id}`}>查看服務內容</LuxuryLink>
      </article>)}</div>
    </LuxurySection>
    <LuxuryServicePlans showPricingGuide />
    {services.categories.map((service) => <LuxurySection key={service.id} id={service.id} title={service.title} eyebrow={service.englishTitle} description={service.summary}>
      <div className="lx-reading lx-stack">
        <p>{service.description}</p>
        <h3>適用情境</h3>
        <p>{service.scenario}</p>
      </div>
      <LuxuryDisclosure title={`${service.title}：服務內容與技術範圍`}>
        <div className="lx-grid">
          <div>
            <h3>服務內容</h3>
            <LuxuryTextList items={service.items} />
          </div>
          <div>
            <h3>技術範圍</h3>
            <LuxuryTextList items={service.technologies.map(({ name }) => name)} />
          </div>
        </div>
      </LuxuryDisclosure>
      {service.id === "website-development" && <aside className="lx-note lx-stack" aria-labelledby="one-page-website-title">
        <h3 id="one-page-website-title">{page.websiteGuide.title}</h3>
        <p>{page.websiteGuide.description}</p>
        <div className="lx-actions">
          <LuxuryLink {...crossSiteLinkProps(showcaseRootHref)} aria-label="作品展示中心｜Showcase（外站，新分頁）">作品展示中心｜Showcase</LuxuryLink>
        </div>
      </aside>}
    </LuxurySection>)}
    <LuxurySection id="service-combinations" title={page.integration.title} description={page.integration.description} eyebrow="SERVICE INTEGRATION">
      <p className="lx-note">{page.integration.exampleLabel}</p>
      <div className="lx-stack">{services.examples.map((example) => <article key={example.title} className="lx-story">
        <h3>{example.title}</h3>
        <LuxuryTextList items={example.services} />
        <p>{example.description}</p>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="services-process" title={page.process.title} description={page.process.description} eyebrow="OUR PROCESS">
      <LuxuryCooperation steps={services.process} />
    </LuxurySection>
    <LuxurySection id="services-next-step" title={page.cta.title} description={page.cta.description}>
      <div className="lx-contact-panel lx-actions">
        <LuxuryLink href={luxuryHref(page.cta.primary.href)} variant="button">{page.cta.primary.label}</LuxuryLink>
        <LuxuryLink href={luxuryHref(page.cta.secondary.href)}>{page.cta.secondary.label}</LuxuryLink>
        <LuxuryLink href={luxuryHref(page.cta.home.href)}>{page.cta.home.label}</LuxuryLink>
        <LuxuryInquiry />
      </div>
    </LuxurySection>
  </div>;
}

export function LuxurySolutions() {
  const { solutions, services, site } = getDesignContent();
  const { page, definitions } = solutions;
  return <div className="lx-pages">
    <LuxuryHero id="solutions-hero" title={page.hero.title} description={page.hero.description} eyebrow={page.hero.englishTitle}>
      <p lang="en">{site.tagline}</p>
      <p lang="en">{site.slogan}</p>
      <LuxuryBadge>{page.directionLabel}</LuxuryBadge>
      <div className="lx-actions">
        <LuxuryLink href={luxuryHref(page.hero.primaryCta.href)} variant="button">{page.hero.primaryCta.label}</LuxuryLink>
        <LuxuryLink href={luxuryHref(page.hero.secondaryCta.href)}>{page.hero.secondaryCta.label}</LuxuryLink>
      </div>
    </LuxuryHero>
    <LuxurySection id="business-challenges" title={page.challenges.title} description={page.challenges.description} eyebrow="BUSINESS CHALLENGES">
      <div className="lx-grid">{definitions.map((solution) => <article key={solution.id} className="lx-story">
        <h3>{solution.challengeTitle}</h3>
        <LuxuryTextList items={solution.challenges} />
        <LuxuryLink href={`#${solution.anchor}`}>{solution.title}</LuxuryLink>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="solutions-overview" title={page.overview.title} description={page.overview.description} eyebrow="SOLUTION DIRECTIONS">
      <p className="lx-note">{page.directionLabel}</p>
      <div className="lx-stack">{definitions.map((solution) => <article key={solution.id} className="lx-story">
        <h3>{solution.title}</h3>
        <p lang="en">{solution.englishTitle}</p>
        <p>{solution.summary}</p>
        <LuxuryLink href={`#${solution.anchor}`}>查看規劃方向</LuxuryLink>
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="solution-details" title={page.details.title} description={page.details.description} eyebrow="FROM CONTEXT TO IMPLEMENTATION">
      <div className="lx-stack">{definitions.map((solution) => {
        const hubLabel = solution.id === "digital-presence" ? "探索網站展示作品" : "作品展示中心｜Showcase";
        const caseRelations = getSolutionCaseRelations(solution.id)
          .filter((entry) => entry.kind !== "candidate" && entry.showcaseUrl)
          .filter((entry, index, entries) => entries.findIndex((item) => item.showcaseUrl === entry.showcaseUrl) === index);
        return <article key={solution.id} id={solution.anchor} aria-labelledby={`${solution.anchor}-title`} className="lx-story lx-stack" data-solution-status={solution.status}>
          <p lang="en">{solution.englishTitle}</p>
          <h3 id={`${solution.anchor}-title`}>{solution.title}</h3>
          <LuxuryBadge>{page.directionLabel}</LuxuryBadge>
          <h4>適用情境</h4>
          <p>{solution.audience}</p>
          <h4>需要理解的問題</h4>
          <LuxuryTextList items={solution.challenges} />
          <h4>方案定位</h4>
          <p>{solution.positioning}</p>
          <LuxuryDisclosure title={`${solution.title}：實施與交付方向`}>
            <div className="lx-stack">
              <h4>涉及能力與技術</h4>
              <LuxuryTextList items={solution.technologies.map(({ name }) => name)} />
              <h4>實施方向</h4>
              <ol className="lx-list">{solution.implementationSteps.map((step) => <li key={step.title}>
                <h5>{step.title}</h5>
                <p>{step.description}</p>
              </li>)}</ol>
              <h4>可規劃的交付</h4>
              <p className="lx-note">實際內容依需求、可用資料與約定範圍確認。</p>
              <LuxuryTextList items={solution.deliverables} />
              <h4>希望改善的面向</h4>
              <LuxuryTextList items={solution.improvementGoals} />
              <h4>相關技術服務</h4>
              <LuxuryServiceLinks ids={solution.serviceIds} />
            </div>
          </LuxuryDisclosure>
          <section className="lx-stack" data-solution-case-group={solution.id} data-solution-showcase-links={solution.id} aria-labelledby={`${solution.anchor}-cases-title`}>
            <h4 id={`${solution.anchor}-cases-title`}>相關作品｜Related Showcase</h4>
            <p className="lx-note">完整作品介紹與互動展示統一於作品展示中心維護。</p>
            {caseRelations.length > 0 && <ul className="lx-stack">{caseRelations.map((entry) => <li key={entry.caseId}>
              {entry.showcaseUrl && <LuxuryLink {...crossSiteLinkProps(entry.showcaseUrl)} aria-label={`查看作品：${entry.title}（外站，新分頁）`}>{entry.title}</LuxuryLink>}
              <p className="lx-note">{entry.statusLabel}</p>
            </li>)}</ul>}
            {(solution.id === "digital-presence" || caseRelations.length === 0) && (
              <LuxuryLink {...crossSiteLinkProps(showcaseRootHref)} aria-label={`${hubLabel}（外站，新分頁）`}>{hubLabel}</LuxuryLink>
            )}
            <p className="lx-note">{websiteCopy.portfolio.crossSite.externalNote}</p>
          </section>
          <LuxuryLink href={luxuryHref(solution.cta.href)} aria-label={`${solution.cta.label}：${solution.title}`}>{solution.cta.label}</LuxuryLink>
        </article>;
      })}</div>
    </LuxurySection>
    <LuxurySection id="solution-technology" title={page.technology.title} description={page.technology.description} eyebrow="CONNECTING CAPABILITIES">
      <div className="lx-grid">{definitions.map((solution) => <article key={solution.id} className="lx-story">
        <h3>{solution.title}</h3>
        <p lang="en">{solution.englishTitle}</p>
        <dl className="lx-definition">
          <div>
            <dt>企業需求</dt>
            <dd>{solution.audience}</dd>
          </div>
          <div>
            <dt>技術能力</dt>
            <dd>
              <LuxuryTextList items={solution.technologies.map(({ name }) => name)} />
            </dd>
          </div>
          <div>
            <dt>對應技術服務</dt>
            <dd>
              <LuxuryServiceLinks ids={solution.serviceIds} />
            </dd>
          </div>
        </dl>
      </article>)}</div>
      <aside className="lx-note lx-stack">
        <h3>{page.technology.support.title}</h3>
        <p>{page.technology.support.description}</p>
        <LuxuryServiceLinks ids={[page.technology.support.serviceId]} />
      </aside>
    </LuxurySection>
    <LuxurySection id="solution-combinations" title={page.combinations.title} description={page.combinations.description} eyebrow="COMBINING SERVICES">
      <div className="lx-stack">{solutions.combinations.map((combination) => <article key={combination.title} className="lx-story lx-stack">
        <p>{combination.label}</p>
        <h3>{combination.title}</h3>
        <p>{combination.description}</p>
        <h4>相關方案方向</h4>
        <ul className="lx-list">{definitions.filter((solution) => combination.solutionIds.some((id) => id === solution.id)).map((solution) => <li key={solution.id}>
          <LuxuryLink href={`#${solution.anchor}`}>{solution.title}</LuxuryLink>
        </li>)}</ul>
        <h4>服務組合</h4>
        <LuxuryServiceLinks ids={combination.serviceIds} />
      </article>)}</div>
    </LuxurySection>
    <LuxurySection id="implementation-approach" title={page.approach.title} description={page.approach.description} eyebrow="OUR APPROACH">
      <LuxuryCooperation steps={services.process} />
    </LuxurySection>
    <LuxurySection id="why-xk-solutions" title={page.value.title} description={page.value.description} eyebrow="WORKING WITH XK">
      <div className="lx-grid">{solutions.valuePrinciples.map((principle) => <article key={principle.title} className="lx-story">
        <h3>{principle.title}</h3>
        <p>{principle.description}</p>
      </article>)}</div>
      <div className="lx-actions">
        <LuxuryLink href={luxuryHref(page.cta.aboutLink.href)}>{page.cta.aboutLink.label}</LuxuryLink>
      </div>
    </LuxurySection>
    <LuxurySection id="solutions-next-step" title={page.cta.title} description={page.cta.description}>
      <div className="lx-contact-panel lx-actions">
        <LuxuryLink href={luxuryHref(page.cta.primaryCta.href)} variant="button">{page.cta.primaryCta.label}</LuxuryLink>
        <LuxuryLink href={luxuryHref(page.cta.secondaryCta.href)}>{page.cta.secondaryCta.label}</LuxuryLink>
        <LuxuryInquiry />
      </div>
    </LuxurySection>
  </div>;
}
