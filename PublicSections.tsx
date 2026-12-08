import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  Send,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type {
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ProjectType,
  PublicSettings,
} from '../types/studio';
import { BrandMark } from './BrandMark';
import { FounderSection } from './FounderSection';

interface PublicSectionsProps {
  pricingPackages: PricingPackage[];
  portfolio: PortfolioItem[];
  settings: PublicSettings;
  onSelectPackage: (pkg: PricingPackage) => void;
  onStartProjectWithType: (projectType: ProjectType) => void;
  onOpenAdminPortal: () => void;
}

const SERVICES: {
  number: string;
  title: string;
  projectType: ProjectType;
  description: string;
  deliverables: string[];
  icon: typeof Palette;
}[] = [
  {
    number: '01',
    title: 'Website Design',
    projectType: 'Business Website',
    description:
      'Beautiful, modern and responsive website designs that make your brand stand out.',
    deliverables: [
      'Custom Royal Emerald or brand-matched color & typography system',
      'Mobile-first layout crafted for 320px to 1440px screens',
      'Clear hierarchy designed to convert visitors into inquiries',
    ],
    icon: Palette,
  },
  {
    number: '02',
    title: 'Web Development',
    projectType: 'Custom Web Development',
    description:
      'Professional and scalable website development for individuals and businesses.',
    deliverables: [
      'Clean, semantic frontend & full-stack architecture',
      'Fast page loads, SEO metadata, and accessible navigation',
      'Contact & lead routing wired for immediate production readiness',
    ],
    icon: Code2,
  },
  {
    number: '03',
    title: 'E-Commerce Website Development',
    projectType: 'E-Commerce Website',
    description:
      'Modern online stores with product catalogs, shopping experiences and business-focused functionality.',
    deliverables: [
      'Structured product catalog, category filtering, and product detail views',
      'Intuitive cart experience and inquiry/order workflow',
      'Mobile-optimized storefront ready for payment gateway connection',
    ],
    icon: ShoppingBag,
  },
  {
    number: '04',
    title: 'Website Maintenance',
    projectType: 'Custom Web Development',
    description:
      'Website updates, improvements, technical assistance and ongoing maintenance.',
    deliverables: [
      'Layout refinements, content updates, and seasonal section additions',
      'Performance checks, responsiveness fixes, and security hardening',
      'Direct studio support whenever your business evolves',
    ],
    icon: Wrench,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Share Your Idea',
    description: 'Tell us what kind of website you need.',
  },
  {
    step: '02',
    title: 'Get a Plan',
    description: 'We review your requirements and prepare a project plan.',
  },
  {
    step: '03',
    title: 'Review & Approve',
    description: 'Review the proposed design and provide feedback.',
  },
  {
    step: '04',
    title: 'Launch Your Website',
    description: 'Your approved website is delivered and launched.',
  },
];

const FAQS = [
  {
    q: 'What services does DREAM WEB Studio provide?',
    a: 'We craft bespoke Website Design, scalable Web Development, E-Commerce Website Development, Landing Pages, Portfolios, and ongoing Website Maintenance for creators, startups, and businesses.',
  },
  {
    q: 'How do I order a website?',
    a: 'Click Start Project or Choose Plan on any package, sign in to your client account, and submit your project brief. You receive an instant Project ID and can track every milestone in your dashboard.',
  },
  {
    q: 'How much does a website cost?',
    a: 'Our transparent packages begin at $20 for the Starter Package, $40 for our most popular Standard Package, and $65 for the Premium Package. Custom scopes are quoted clearly before work starts.',
  },
  {
    q: 'How long does development take?',
    a: 'Delivery estimates are 3–5 days for Starter, 5–7 days for Standard, and 7–10 days for Premium depending on content readiness and feedback speed.',
  },
  {
    q: 'Can I request custom features?',
    a: 'Yes. Inside the Start Project form you can list required features, reference URLs, and select Custom Web Development so we can tailor the architecture to your exact goals.',
  },
  {
    q: 'Do you create E-Commerce websites?',
    a: 'Yes. We design and develop modern product catalogs, category filters, shopping bag interfaces, and business storefronts tailored to your products.',
  },
  {
    q: 'How can I contact the studio?',
    a: 'You can send an inquiry directly through our Contact section below, email our studio contact address when listed, or submit a brief inside your client dashboard.',
  },
  {
    q: 'Can I track my project?',
    a: 'Every submitted project appears inside your private Customer Dashboard with real-time status updates from New Request and Under Review through In Progress and Completed.',
  },
];

const PORTFOLIO_CATEGORIES: ('All' | PortfolioCategory)[] = [
  'All',
  'Business Websites',
  'E-Commerce Websites',
  'Portfolio Websites',
  'Creative Websites',
  'Landing Pages',
];

export function PublicSections({
  pricingPackages,
  portfolio,
  settings,
  onSelectPackage,
  onStartProjectWithType,
  onOpenAdminPortal,
}: PublicSectionsProps) {
  const [activeService, setActiveService] = useState<(typeof SERVICES)[number] | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const [previewItem, setPreviewItem] = useState<PortfolioItem | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredPortfolio =
    selectedCategory === 'All'
      ? portfolio
      : portfolio.filter((item) => item.category === selectedCategory);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (contactSending) return;
    setContactSending(true);
    setContactFeedback(null);
    try {
      const res = await api.sendContact({
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage,
      });
      const emailNote =
        res.message.emailNotificationStatus === 'sent'
          ? ' Our studio owner has also been notified by email.'
          : ' Your message is saved in our studio inbox for review.';
      setContactFeedback({
        type: 'success',
        text: `Thank you for reaching out.${emailNote}`,
      });
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
    } catch (err) {
      setContactFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send inquiry right now.',
      });
    } finally {
      setContactSending(false);
    }
  };

  return (
    <>
      {/* SERVICES SECTION — Pearl White canvas, White cards with Emerald icons */}
      <section id="services" className="bg-[#F8F9F5] py-20 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
              CAPABILITIES
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]"
              style={{ textWrap: 'balance' }}
            >
              Crafted Digital Services
            </h2>
            <p className="mt-4 text-base text-[#52665C] leading-relaxed">
              From refined brand sites to online stores, every engagement blends visual poise with
              dependable engineering.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.number}
                  className="group flex flex-col justify-between rounded-lg border border-[#123D30]/12 bg-white p-7 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C6A15B]/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#E8EFE7] text-[#123D30]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#52665C]">
                        {service.number}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold text-[#0B291F]">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52665C]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#E8EFE7]">
                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#123D30] hover:text-[#C6A15B] transition-colors cursor-pointer"
                    >
                      <span>Learn More</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING SECTION — Pearl White / Warm Ivory surface, White cards with Gold details */}
      <section id="pricing" className="border-y border-[#123D30]/10 bg-[#F2F0E8] py-20 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
              TRANSPARENT PACKAGES
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]"
              style={{ textWrap: 'balance' }}
            >
              Curated Pricing Tiers
            </h2>
            <p className="mt-4 text-base text-[#52665C]">
              Clear fixed-scope packages with direct communication and guided project approval.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {pricingPackages.map((pkg) => (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-lg bg-white p-7 sm:p-8 ${
                  pkg.isPopular
                    ? 'border-2 border-[#C6A15B] shadow-md'
                    : 'border border-[#123D30]/12'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold text-[#0B291F]">
                      {pkg.name}
                    </h3>
                    {pkg.isPopular && (
                      <span className="text-xs font-semibold tracking-wider text-[#C6A15B] whitespace-nowrap">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-semibold tabular-nums text-[#123D30]">
                      ${pkg.price}
                    </span>
                    <span className="text-xs text-[#52665C]">· {pkg.deliveryEstimate}</span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#52665C]">
                    {pkg.description}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-[#E8EFE7] pt-6">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#0B291F]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`flex min-h-[46px] w-full items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                      pkg.isPopular
                        ? 'bg-[#123D30] text-[#F8F9F5] hover:bg-[#0B291F]'
                        : 'border border-[#C6A15B] bg-white text-[#0B291F] hover:bg-[#C6A15B]/15'
                    }`}
                  >
                    Choose Plan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO SECTION — Pearl White */}
      <section id="portfolio" className="bg-[#F8F9F5] py-20 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
                DEMONSTRATION GALLERY
              </p>
              <h2
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]"
                style={{ textWrap: 'balance' }}
              >
                Studio Demo Designs
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#52665C]">
                Curated concept demonstrations illustrating architectural layouts across industries.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Portfolio categories"
              className="flex flex-wrap gap-1.5 rounded-lg bg-[#E8EFE7] p-1"
            >
              {PORTFOLIO_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-[#123D30] text-[#F8F9F5]'
                      : 'text-[#52665C] hover:text-[#0B291F]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {filteredPortfolio.length === 0 ? (
            <div className="mt-12 rounded-lg border border-[#123D30]/12 bg-white p-12 text-center">
              <p className="text-base font-medium text-[#0B291F]">
                No studio demos in this category yet.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="mt-4 inline-flex min-h-[40px] items-center rounded-md bg-[#123D30] px-4 py-2 text-xs font-semibold text-[#F8F9F5] cursor-pointer"
              >
                Show All Demos
              </button>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPortfolio.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-[#123D30]/12 bg-white"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#123D30]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={`${item.name} — ${item.category}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0B291F] via-[#123D30] to-[#1C5942] p-6 text-[#F8F9F5]">
                        <div className="flex items-center justify-between border-b border-[#C6A15B]/30 pb-3">
                          <span className="font-mono text-xs text-[#D8B56C]">DW CONCEPT</span>
                          <Layers className="h-4 w-4 text-[#C6A15B]" />
                        </div>
                        <div>
                          <p className="text-xs text-[#D8B56C]">{item.category}</p>
                          <p className="mt-1 font-display text-xl font-semibold text-[#F8F9F5]">
                            {item.name}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#52665C]">
                        <span>{item.category}</span>
                        {item.isConceptDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Studio Concept Demo</span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-[#0B291F]">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#52665C]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E8EFE7] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#123D30] hover:text-[#C6A15B] transition-colors cursor-pointer"
                      >
                        <span>Inspect Preview</span>
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ABOUT SECTION — Soft Sage (#E8EFE7) */}
      <section id="about" className="bg-[#E8EFE7] py-20 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-lg border border-[#123D30]/15 bg-[#0B291F]">
                <img
                  src="/src/assets/images/about_botanical_atelier_1796714253575.jpg"
                  alt="DREAM WEB Studio editorial design desk"
                  referrerPolicy="no-referrer"
                  className="h-full w-full min-h-[280px] object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
                  ABOUT DREAM WEB STUDIO
                </p>
                <h2
                  className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]"
                  style={{ textWrap: 'balance' }}
                >
                  Your Vision. Our Creation.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#123D30]">
                  DREAM WEB Studio is a creative digital studio focused on delivering beautiful,
                  modern and affordable web experiences. We believe every idea deserves a
                  professional digital presence.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#123D30]/15 pt-8">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B291F]">
                    Our Mission
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52665C]">
                    Deliver bespoke, responsive websites for individuals, creators, startups, and
                    growing businesses without agency overhead.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B291F]">
                    Core Values
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52665C]">
                    Architectural clarity, honest timelines, transparent pricing, and direct
                    collaboration from brief to launch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT THE FOUNDER — Pearl White (#F8F9F5) */}
      <FounderSection />

      {/* HOW IT WORKS — Warm Ivory (#F2F0E8) */}
      <section className="border-t border-[#123D30]/10 bg-[#F2F0E8] py-20 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
              STUDIO PROCESS
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]">
              Four Clear Steps to Launch
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-lg border border-[#123D30]/12 bg-white p-6"
              >
                <div>
                  <span className="font-mono text-sm font-medium tabular-nums text-[#C6A15B]">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#0B291F]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52665C]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION — White & Soft Sage */}
      <section id="faq" className="border-t border-[#123D30]/10 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]">
              Clarity Before You Begin
            </h2>
          </div>

          <div className="mt-12 divide-y divide-[#E8EFE7] rounded-lg border border-[#123D30]/12 bg-[#F8F9F5]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="px-6 py-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left text-sm sm:text-base font-semibold text-[#0B291F] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#123D30] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm leading-relaxed text-[#52665C]">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION — Deep Emerald Green (#123D30) */}
      <section id="contact" className="bg-[#123D30] py-20 sm:py-24 text-[#F8F9F5]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#D8B56C]">
                DIRECT INQUIRY
              </p>
              <h2
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F8F9F5]"
                style={{ textWrap: 'balance' }}
              >
                Discuss Your Project
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#F8F9F5]/85">
                Have a question before selecting a package? Send our studio a message and we will
                respond directly.
              </p>

              <div className="mt-8 space-y-4 border-t border-[#C6A15B]/25 pt-8 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B56C]" />
                  <div>
                    <p className="text-xs text-[#F8F9F5]/65">Studio Contact Email</p>
                    {settings.contactEmail ? (
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="mt-0.5 inline-block font-medium text-[#F8F9F5] hover:text-[#D8B56C]"
                      >
                        {settings.contactEmail}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-[#F8F9F5]/75">
                        Configure studio contact email in Admin Settings.
                      </p>
                    )}
                  </div>
                </div>

                {settings.whatsappUrl && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B56C]" />
                    <div>
                      <p className="text-xs text-[#F8F9F5]/65">WhatsApp Direct</p>
                      <a
                        href={settings.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-block font-medium text-[#D8B56C] hover:underline"
                      >
                        Message on WhatsApp
                      </a>
                    </div>
                  </div>
                )}

                {(settings.instagramUrl || settings.linkedinUrl || settings.githubUrl) && (
                  <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-[#D8B56C]">
                    {settings.instagramUrl && (
                      <a
                        href={settings.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        Instagram
                      </a>
                    )}
                    {settings.linkedinUrl && (
                      <a
                        href={settings.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        LinkedIn
                      </a>
                    )}
                    {settings.githubUrl && (
                      <a
                        href={settings.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        GitHub
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="rounded-lg border border-[#C6A15B]/30 bg-[#0B291F] p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#F8F9F5]/85"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full min-h-[44px] rounded-md border border-[#C6A15B]/30 bg-[#123D30]/60 px-3.5 text-sm text-[#F8F9F5] placeholder:text-[#F8F9F5]/40 focus:border-[#D8B56C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#F8F9F5]/85"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full min-h-[44px] rounded-md border border-[#C6A15B]/30 bg-[#123D30]/60 px-3.5 text-sm text-[#F8F9F5] placeholder:text-[#F8F9F5]/40 focus:border-[#D8B56C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-[#F8F9F5]/85"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="Website inquiry or package question"
                    className="mt-1.5 w-full min-h-[44px] rounded-md border border-[#C6A15B]/30 bg-[#123D30]/60 px-3.5 text-sm text-[#F8F9F5] placeholder:text-[#F8F9F5]/40 focus:border-[#D8B56C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#F8F9F5]/85"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    minLength={10}
                    maxLength={2500}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share a brief overview of your goals..."
                    className="mt-1.5 w-full rounded-md border border-[#C6A15B]/30 bg-[#123D30]/60 p-3.5 text-sm text-[#F8F9F5] placeholder:text-[#F8F9F5]/40 focus:border-[#D8B56C] focus:outline-none"
                  />
                </div>

                {contactFeedback && (
                  <p
                    role="status"
                    className={`rounded-md px-4 py-3 text-sm ${
                      contactFeedback.type === 'success'
                        ? 'bg-[#1C5942] text-[#F8F9F5]'
                        : 'bg-red-900/60 text-red-100'
                    }`}
                  >
                    {contactFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={contactSending}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#C6A15B] px-6 py-2.5 text-sm font-semibold text-[#0B291F] hover:bg-[#D8B56C] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{contactSending ? 'Sending Inquiry...' : 'Send Inquiry'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER — Deep Botanical Green (#0B291F) */}
      <footer className="border-t border-[#C6A15B]/20 bg-[#0B291F] py-12 text-[#F8F9F5]/80">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <BrandMark lightText />
            <p className="mt-3 text-xs text-[#F8F9F5]/65">
              DREAM WEB STUDIO — Your Vision. Our Creation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#services" className="hover:text-[#D8B56C]">
              Services
            </a>
            <a href="#pricing" className="hover:text-[#D8B56C]">
              Pricing
            </a>
            <a href="#portfolio" className="hover:text-[#D8B56C]">
              Portfolio
            </a>
            <a href="#faq" className="hover:text-[#D8B56C]">
              FAQ
            </a>
            <button
              type="button"
              onClick={onOpenAdminPortal}
              className="text-[#D8B56C]/85 hover:text-[#D8B56C] cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-[1200px] border-t border-[#C6A15B]/15 px-4 pt-6 text-xs text-[#F8F9F5]/55 sm:px-6">
          © {new Date().getFullYear()} DREAM WEB Studio. All rights reserved.
        </div>
      </footer>

      {/* SERVICE DETAIL MODAL */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div className="w-full max-w-lg rounded-lg border border-[#C6A15B]/40 bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#C6A15B]">SERVICE {activeService.number}</p>
                <h3
                  id="service-modal-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#0B291F]"
                >
                  {activeService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                aria-label="Close service details"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52665C] hover:bg-[#E8EFE7] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#52665C]">
              {activeService.description}
            </p>
            <ul className="mt-5 space-y-2.5 border-t border-[#E8EFE7] pt-5">
              {activeService.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-2.5 text-sm text-[#0B291F]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="min-h-[42px] rounded-md border border-[#123D30]/20 px-4 py-2 text-sm font-medium text-[#52665C] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const pt = activeService.projectType;
                  setActiveService(null);
                  onStartProjectWithType(pt);
                }}
                className="min-h-[42px] rounded-md bg-[#123D30] px-5 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
              >
                Request This Service
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PORTFOLIO PREVIEW MODAL */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-lg border border-[#C6A15B]/40 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8EFE7] px-6 py-4">
              <div>
                <p className="text-xs text-[#52665C]">
                  {previewItem.category} ·{' '}
                  {previewItem.isConceptDemo ? 'Studio Concept Demo' : 'Studio Showcase'}
                </p>
                <h3
                  id="portfolio-modal-title"
                  className="font-display text-xl font-semibold text-[#0B291F]"
                >
                  {previewItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#52665C] hover:bg-[#E8EFE7] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              {previewItem.imageUrl ? (
                <img
                  src={previewItem.imageUrl}
                  alt={previewItem.name}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full rounded-md object-cover border border-[#123D30]/10"
                />
              ) : (
                <div className="aspect-[4/3] w-full rounded-md bg-[#0B291F] p-8 flex flex-col justify-between text-[#F8F9F5]">
                  <span className="font-mono text-xs text-[#D8B56C]">ARCHITECTURAL DEMO</span>
                  <div>
                    <h4 className="font-display text-2xl font-semibold">{previewItem.name}</h4>
                    <p className="mt-2 text-sm text-[#F8F9F5]/80">{previewItem.description}</p>
                  </div>
                </div>
              )}
              <p className="mt-5 text-sm leading-relaxed text-[#52665C]">
                {previewItem.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                {previewItem.livePreviewUrl && !previewItem.livePreviewUrl.startsWith('#') ? (
                  <a
                    href={previewItem.livePreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#123D30]/20 px-4 py-2 text-sm font-medium text-[#123D30] hover:bg-[#E8EFE7]"
                  >
                    <span>Open Live URL</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-xs text-[#52665C]">
                    Interactive concept preview inside DREAM WEB Studio
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPreviewItem(null);
                    onStartProjectWithType('Business Website');
                  }}
                  className="min-h-[42px] rounded-md bg-[#123D30] px-5 py-2 text-sm font-semibold text-[#F8F9F5] hover:bg-[#0B291F] cursor-pointer"
                >
                  Build Something Similar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
