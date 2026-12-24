import { useEffect, useState } from 'react';
import { AnimatePresence, useMotionValueEvent } from 'motion/react';
import * as m from 'motion/react-m';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, MessageCircle, X } from 'lucide-react';
import { site } from '@/content';
import Photo from '@/components/Photo';
import { usePageScroll } from '@/lib/scroll';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();
  const { y: scrollY } = usePageScroll();

  // Slide the bar away while scrolling down, bring it back on any scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 220);
    setScrolled(y > 40);
  });

  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const light = scrolled && !menuOpen; // white bar, dark text
  const whatsapp = `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`;

  return (
    <>
      <m.header
        initial={false}
        animate={{ y: hidden && !menuOpen ? '-105%' : '0%' }}
        transition={{ duration: 0.5, ease: EASE }}
        className={cn('fixed inset-x-0 top-0 z-50 transition-colors duration-300', light ? 'bg-white text-ink border-b border-ink/10' : 'text-white')}
      >
        <div className={cn('kf-gutter flex items-center justify-between gap-6 transition-[height] duration-300 short:!h-16', light ? 'h-20 md:h-24' : 'h-24 md:h-32')}>
          <Link to="/" aria-label="Kalki Foundations, home" className="shrink-0">
            {/* Both are loaded from the start, so the logo never blinks when the bar turns white */}
            {(['dark', 'light'] as const).map((on) => (
              <Photo key={on} slot={`logo/mark-on-${on}-small`} sizes="200px" fetchPriority={on === 'dark' ? undefined : 'low'} alt="Kalki Foundations" width={400} height={217} className={cn('w-auto transition-[height] duration-300 short:!h-14', light ? 'h-16 md:h-20' : 'h-[4.5rem] md:h-24', (on === 'light') !== light && 'hidden')} />
            ))}
          </Link>

          <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-8 whitespace-nowrap text-[0.95rem] font-medium">
            {site.nav.map((n) => (
              <NavLink key={n.id} to={n.href} end className="group relative py-2">
                {({ isActive }) => (
                  <>
                    {n.label}
                    <span className={cn('absolute inset-x-0 bottom-0.5 h-0.5 bg-gold origin-left transition-transform duration-500 ease-out', isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100')} />
                  </>
                )}
              </NavLink>
            ))}
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-gold !min-h-[2.9rem]"><MessageCircle size={18} /> WhatsApp</a>
          </nav>

          <div className="xl:hidden flex items-center gap-1">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="grid place-items-center h-12 w-12 rounded-full"><MessageCircle size={24} /></a>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'} className="grid place-items-center h-12 w-12 -mr-3 rounded-full">
              {menuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </m.header>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
            className="xl:hidden fixed inset-0 z-40 overflow-y-auto bg-umber text-white kf-gutter pt-32 pb-10 flex flex-col"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {site.nav.map((n, i) => (
                <m.div key={n.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 + i * 0.05, ease: EASE }}>
                  <Link to={n.href} onClick={() => setMenuOpen(false)} aria-current={pathname === n.href ? 'page' : undefined} className={cn('block py-2.5 kf-h2 !text-[clamp(1.9rem,8vw,3rem)]', pathname === n.href ? 'text-gold' : '')}>{n.label}</Link>
                </m.div>
              ))}
            </nav>
            <div className="mt-auto pt-10 flex flex-col gap-2 text-white/80">
              <a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className="py-1 text-lg">{site.phone_mobile}</a>
              <a href={`mailto:${site.email}`} className="py-1 break-all">{site.email}</a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
