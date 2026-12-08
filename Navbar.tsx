import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/studio';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  user: UserProfile | null;
  activeView: 'public' | 'customer' | 'admin';
  onNavigateSection: (sectionId: string) => void;
  onOpenAuth: () => void;
  onStartProject: () => void;
  onOpenDashboard: () => void;
}

const NAV_LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'about', label: 'About' },
  { id: 'faq', label: 'FAQ' },
];

export function Navbar({
  user,
  activeView,
  onNavigateSection,
  onOpenAuth,
  onStartProject,
  onOpenDashboard,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C6A15B]/20 bg-[#0B291F]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        <BrandMark lightText onClick={() => handleLinkClick('home')} />

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#F8F9F5]/85">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="hover:text-[#D8B56C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Home
          </button>
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="hover:text-[#D8B56C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hover:text-[#D8B56C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hidden sm:inline-flex items-center text-sm font-medium text-[#D8B56C] hover:text-[#F8F9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeView !== 'public'
                ? 'Storefront'
                : user.role === 'admin'
                  ? 'Admin Studio'
                  : 'Dashboard'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center text-sm font-medium text-[#F8F9F5]/90 hover:text-[#D8B56C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#C6A15B] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B291F] hover:bg-[#D8B56C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Project
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#C6A15B]/35 text-[#F8F9F5] lg:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#C6A15B]/20 bg-[#0B291F] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {[{ id: 'home', label: 'Home' }, ...NAV_LINKS, { id: 'contact', label: 'Contact' }].map(
              (link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className="flex min-h-[44px] items-center px-3 text-left text-sm font-medium text-[#F8F9F5] hover:bg-[#123D30] rounded-md cursor-pointer"
                >
                  {link.label}
                </button>
              )
            )}
            <div className="mt-3 pt-3 border-t border-[#C6A15B]/20 flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDashboard();
                  }}
                  className="flex min-h-[44px] items-center justify-center rounded-md border border-[#C6A15B] text-sm font-medium text-[#D8B56C] cursor-pointer"
                >
                  {user.role === 'admin' ? 'Open Admin Studio' : 'Open Client Dashboard'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="flex min-h-[44px] items-center justify-center rounded-md border border-[#C6A15B]/50 text-sm font-medium text-[#F8F9F5] cursor-pointer"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
