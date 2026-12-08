import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  onExplorePackages: () => void;
  onViewPortfolio: () => void;
}

const TRUST_HIGHLIGHTS = [
  'Mobile Responsive',
  'Starting From $20',
  'Fast Delivery',
  'Direct Support',
];

export function HeroSection({ onExplorePackages, onViewPortfolio }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative flex min-h-[560px] sm:min-h-[640px] lg:min-h-[700px] items-center overflow-hidden bg-[#0B291F] text-[#F8F9F5]"
    >
      <img
        src="/assets/aistudio/file_00000000d934820899ab1a577a8a6d7d_98dea208.png"
        alt="DREAM WEB Studio luxury emerald and champagne-gold abstract floral artwork"
        loading="eager"
        decoding="async"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[42%_center] sm:object-center"
      />

      {/* Subtle radial dark emerald scrim concentrated behind central text so corner floral gold details stay luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,41,31,0.72)_0%,rgba(11,41,31,0.32)_58%,rgba(11,41,31,0.42)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B291F]/70 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#D8B56C]">
            DREAM WEB STUDIO · YOUR VISION. OUR CREATION.
          </p>

          <h1
            className="mt-5 font-display font-semibold tracking-tight text-[#F8F9F5] drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]"
            style={{
              fontSize: 'clamp(2.25rem, 4.6vw, 4rem)',
              lineHeight: 1.12,
              textWrap: 'balance',
            }}
          >
            Premium Websites.
            <span className="mt-1 block text-[#D8B56C]">Affordable Prices.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#F8F9F5]/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.4)]">
            Transform your ideas into beautiful digital experiences with DREAM WEB Studio.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={onExplorePackages}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-[#C6A15B] px-7 py-3 text-sm font-semibold text-[#0B291F] shadow-sm hover:bg-[#D8B56C] transition-colors cursor-pointer"
            >
              <span>Explore Packages</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onViewPortfolio}
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-md border border-[#D8B56C]/75 bg-[#0B291F]/55 backdrop-blur-xs px-7 py-3 text-sm font-medium text-[#F8F9F5] hover:border-[#D8B56C] hover:text-[#D8B56C] transition-colors cursor-pointer"
            >
              View Our Work
            </button>
          </motion.div>

          <div className="mt-12 pt-8 border-t border-[#C6A15B]/30 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#F8F9F5]/85">
            {TRUST_HIGHLIGHTS.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-5">
                <span>{item}</span>
                {idx < TRUST_HIGHLIGHTS.length - 1 && (
                  <span aria-hidden="true" className="text-[#C6A15B]/70">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
