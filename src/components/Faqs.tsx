import { Plus } from 'lucide-react';
import SplitText from '@/components/motion/SplitText';
import { faqs, type Faq } from '@/content/faqs';
import { cn } from '@/lib/utils';

/** Questions and answers for a page. Answers stay in the HTML when closed, so search
 *  engines and AI assistants can read them. */
export default function Faqs({ page = '', items = faqs[page], heading = 'Questions buyers ask', className }: { page?: string; items?: Faq[]; heading?: string; className?: string }) {
  return (
    <section className={cn('kf-gutter kf-section grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20', className)}>
      <h2 className="kf-h2 text-ink lg:sticky lg:top-32 self-start"><SplitText text={heading} inView /></h2>
      <div>
        {items.map((f, i) => (
          <details key={f.q} open={i === 0} className="group border-t border-ink/15 last:border-b">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 md:py-7 [&::-webkit-details-marker]:hidden">
              <h3 className="kf-h3 !text-[clamp(1.2rem,1.6vw,1.5rem)] text-ink">{f.q}</h3>
              <Plus aria-hidden size={24} className="mt-0.5 shrink-0 text-ochre transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-2xl pb-7 text-lg leading-relaxed text-ink/75">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
