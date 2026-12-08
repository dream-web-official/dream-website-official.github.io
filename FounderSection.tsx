import {
  BookOpen,
  Briefcase,
  Camera,
  Code2,
  Cpu,
  Lightbulb,
  Mic,
  Sparkles,
} from 'lucide-react';

const CORE_SKILLS = [
  {
    title: 'Website Creation & Development',
    detail: 'Designing, building, and publishing responsive websites with modern web tools.',
    icon: Code2,
  },
  {
    title: 'Creative Thinking',
    detail: 'Turning imaginative concepts into clear, structured digital experiences.',
    icon: Sparkles,
  },
  {
    title: 'AI-Assisted Digital Creation',
    detail: 'Experimenting thoughtfully with modern AI tools to craft refined interfaces.',
    icon: Cpu,
  },
  {
    title: 'Public Speaking & Communication',
    detail: 'Articulating ideas clearly and collaborating warmly with every client.',
    icon: Mic,
  },
  {
    title: 'Problem Solving',
    detail: 'Breaking down technical and visual challenges into practical solutions.',
    icon: Lightbulb,
  },
  {
    title: 'Digital Entrepreneurship',
    detail: 'Building purposeful digital ventures focused on real-world value.',
    icon: Briefcase,
  },
  {
    title: 'Continuous Learning',
    detail: 'Consistently exploring new platforms, design craft, and engineering habits.',
    icon: BookOpen,
  },
];

const BIOGRAPHY_PARAGRAPHS = [
  "Hello, I'm Sadat — a young dreamer, student, creative thinker and aspiring entrepreneur.",
  'I believe that great achievements begin with curiosity, creativity and the courage to turn ideas into reality.',
  'My journey is driven by a strong interest in technology, website development, digital creativity and entrepreneurship. I enjoy exploring new technologies, experimenting with AI-powered tools, building websites and continuously developing my technical skills.',
  'I have a passion for creative problem-solving, public speaking, communication and transforming imaginative ideas into practical projects.',
  'Through my journey with website creation and digital tools, I have been learning how to design, develop and publish websites using modern platforms and technologies.',
  'My ultimate goal is to build successful digital businesses, create meaningful opportunities, support my family and use my future success to help people.',
  'DREAM WEB Studio represents more than a business to me. It represents my ambition, creativity, dedication and the beginning of a much bigger journey.',
  'I believe that success is not only about earning money; it is also about creating value and making a positive difference.',
];

export function FounderSection() {
  return (
    <section id="founder" className="bg-[#F8F9F5] py-20 sm:py-24 border-t border-[#123D30]/10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#C6A15B]" />
            <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
              ABOUT THE FOUNDER
            </p>
          </div>
          <h2
            className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0B291F]"
            style={{ textWrap: 'balance' }}
          >
            Meet the Mind Behind DREAM WEB.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Editorial Portrait Placeholder + Vision & Motto */}
          <div className="lg:col-span-5 space-y-6">
            <figure className="relative overflow-hidden rounded-lg border border-[#C6A15B]/50 bg-gradient-to-b from-[#0B291F] via-[#123D30] to-[#0B291F] p-6 sm:p-8 text-[#F8F9F5]">
              <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-between border border-[#C6A15B]/40 p-6 text-center">
                <span className="text-[11px] font-medium tracking-[0.26em] text-[#D8B56C]">
                  FOUNDER PORTRAIT
                </span>

                <div className="flex flex-col items-center">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-md border border-[#C6A15B] bg-[#0B291F]/80">
                    <span className="font-display text-2xl font-semibold tracking-wider text-[#D8B56C]">
                      DW
                    </span>
                  </span>
                  <div className="mt-5 inline-flex items-center gap-2 text-xs text-[#F8F9F5]/75">
                    <Camera className="h-3.5 w-3.5 text-[#C6A15B]" />
                    <span>Portrait slot reserved for Sadat</span>
                  </div>
                </div>

                <div className="w-full border-t border-[#C6A15B]/30 pt-4">
                  <p className="font-display text-xl font-semibold text-[#F8F9F5]">Sadat</p>
                  <p className="mt-1 text-xs text-[#D8B56C]">
                    Founder &amp; Creative Director · DREAM WEB Studio
                  </p>
                </div>
              </div>
            </figure>

            <div className="rounded-lg border border-[#C6A15B]/40 bg-[#F2F0E8] p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#52665C]">MY VISION</p>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#0B291F]">
                To build meaningful digital products, establish successful businesses, create
                opportunities and contribute positively to society.
              </p>
            </div>

            <div className="rounded-lg border border-[#C6A15B]/50 bg-[#123D30] p-6 text-[#F8F9F5]">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#D8B56C]">MY MOTTO</p>
              <p className="mt-2 font-display text-xl sm:text-2xl font-semibold text-[#F8F9F5]">
                &ldquo;Stay Happy Always.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Column: Editorial Biography */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#123D30]/12 bg-white p-7 sm:p-10">
              <div className="border-b border-[#E8EFE7] pb-6">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B291F]">
                  Sadat
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#C6A15B]">
                  Founder &amp; Creative Director of DREAM WEB Studio
                </p>
              </div>

              <div className="mt-6 space-y-4 text-[15px] sm:text-base leading-[1.78] text-[#123D30]">
                {BIOGRAPHY_PARAGRAPHS.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={idx === 0 ? 'font-medium text-[#0B291F]' : undefined}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Core Skills Grid */}
        <div className="mt-16 border-t border-[#123D30]/12 pt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-[#52665C]">
                FOUNDATION &amp; STRENGTHS
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#0B291F]">
                My Core Skills
              </h3>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_SKILLS.map((skill) => {
              const Icon = skill.icon;
              return (
                <article
                  key={skill.title}
                  className="flex flex-col justify-between rounded-lg border border-[#123D30]/12 bg-white p-6 transition-colors duration-200 hover:border-[#C6A15B]"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#E8EFE7] text-[#123D30]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h4 className="mt-4 font-display text-base font-semibold text-[#0B291F]">
                      {skill.title}
                    </h4>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#52665C]">
                      {skill.detail}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
