import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import Skyline from '@/components/motion/Skyline';
import SplitText from '@/components/motion/SplitText';
import { site } from '@/content';

/** Closing band shared by every page: one invitation, the phone number, and two ways to reply. */
export default function CtaBand({ heading, subheading }: { heading: string; subheading: string }) {
  return (
    <section className="relative overflow-hidden bg-gold text-ink">
      <div className="relative kf-gutter kf-section !pb-10 md:!pb-14 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h2 className="kf-h2 max-w-[14em] mb-5"><SplitText text={heading} inView /></h2>
          <p className="text-lg leading-relaxed text-ink/80 max-w-xl">{subheading}</p>
        </div>
        <div className="lg:justify-self-end">
          <a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className="kf-link kf-h3 !text-[clamp(1.75rem,3.2vw,3rem)] tabular-nums whitespace-nowrap pb-1">{site.phone_mobile}</a>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/contact" className="kf-btn kf-btn-ink">Send an enquiry <ArrowUpRight size={18} className="kf-arrow" /></Link>
            <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-line-dark"><MessageCircle size={18} /> WhatsApp us</a>
          </div>
        </div>
      </div>
      <Skyline className="h-24 md:h-auto text-ink/45" />
    </section>
  );
}
