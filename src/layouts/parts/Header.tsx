import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Link, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { site } from '@/content';
import { mediaUrl } from '@/lib/media';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();

  // Slide the bar away while scrolling down, bring it back on any scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 220 && !menuOpen);
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const linkClass = (scrolled: boolean) =>
    ['relative text-xs font-semibold tracking-widest uppercase transition-colors duration-200 group', scrolled ? 'text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))]' : 'text-white/90 hover:text-white'].join(' ');

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: hidden ? '-110%' : 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={[
        'fixed top-0 left-0 right-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500',
        scrolled ? 'bg-[hsl(var(--background))]/85 backdrop-blur-xl shadow-[0_10px_40px_-20px_rgba(0,0,0,0.35)]' : 'bg-transparent',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between h-20 md:h-24">
        {/* Logo */}
        <Link to="/" className="flex items-center shrink min-w-0">
          <img
            src={mediaUrl('logo/horizontal')}
            alt="Kalki Foundations"
            className="block h-auto max-h-14 md:max-h-20 w-auto max-w-[260px] object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          <Link to="/" className={linkClass(scrolled)}><span>{site.nav[0].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <Link to="/about" className={linkClass(scrolled)}><span>{site.nav[1].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <Link to="/services" className={linkClass(scrolled)}><span>{site.nav[2].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <Link to="/projects" className={linkClass(scrolled)}><span>{site.nav[3].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <Link to="/why-us" className={linkClass(scrolled)}><span>{site.nav[4].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <Link to="/contact" className={linkClass(scrolled)}><span>{site.nav[5].label}</span><span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-300 group-hover:w-full" /></Link>
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 px-5 py-2 text-xs font-bold tracking-widest uppercase border border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-all duration-200"
          >
            WhatsApp
          </a>
        </nav>

        {/* Mobile toggle */}
        <button
          className={['lg:hidden p-2 transition-colors', scrolled ? 'text-[hsl(var(--foreground))]' : 'text-white'].join(' ')}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, rotateX: -25, y: -12 }}
          animate={{ opacity: 1, rotateX: 0, y: 0 }}
          exit={{ opacity: 0, rotateX: -20, y: -8 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: '50% 0%', transformPerspective: 900 }}
          className="lg:hidden bg-[hsl(var(--background))] border-t border-[hsl(var(--border))] px-6 py-6 flex flex-col gap-5">
          <Link to="/" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[0].label}</Link>
          <Link to="/about" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[1].label}</Link>
          <Link to="/services" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[2].label}</Link>
          <Link to="/projects" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[3].label}</Link>
          <Link to="/why-us" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[4].label}</Link>
          <Link to="/contact" className="text-sm font-semibold tracking-widest uppercase text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">{site.nav[5].label}</Link>
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 px-5 py-2.5 text-xs font-bold tracking-widest uppercase border border-[hsl(var(--primary))] text-[hsl(var(--primary))] text-center hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-all duration-200"
          >
            WhatsApp Enquiry
          </a>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.header>
  );
}

