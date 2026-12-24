import { Facebook, Instagram } from 'lucide-react';
import { Link } from 'react-router';
import { services, site } from '@/content';
import Photo from '@/components/Photo';

const link = 'inline-block py-1 text-white/75 hover:text-gold transition-colors';

export default function Footer() {
  return (
    <footer className="bg-umber text-white">
      <div className="kf-gutter pt-20 pb-14 grid gap-x-6 gap-y-12 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,3fr)_minmax(0,3fr)]">
        <div className="col-span-2 md:col-span-1">
          <Photo slot="logo/full-on-dark" sizes="288px" alt="Kalki Foundations. Building trust, creating legacy." width={900} height={593} loading="lazy" className="w-72 max-w-full h-auto mb-7" />
          <p className="text-white/75 leading-relaxed max-w-sm">{site.description}</p>
        </div>
        <nav aria-label="Footer navigation">
          <h2 className="font-semibold mb-3">Explore</h2>
          <ul>{site.nav.map((n) => <li key={n.id}><Link to={n.href} className={link}>{n.label}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className="font-semibold mb-3">Services</h2>
          <ul>{services.items.map((s) => <li key={s.id}><Link to={`/services#${s.id}`} className={link}>{s.title}</Link></li>)}</ul>
        </div>
        <div className="col-span-2 md:col-span-1">
          <h2 className="font-semibold mb-3">Visit or call</h2>
          <address className="not-italic text-white/75 leading-relaxed mb-3">
            {site.address_line1}<br />{site.address_line2}<br />{site.address_line3}<br />{site.address_line4}
          </address>
          <a href={site.maps_url} target="_blank" rel="noopener noreferrer" className={link}>View on Google Maps</a>
          <ul className="mt-3">
            <li><a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className={link}>{site.phone_mobile}</a></li>
            <li><a href={`tel:${site.phone_landline.replace(/\s/g, '')}`} className={link}>{site.phone_landline}</a></li>
            <li><a href={`mailto:${site.email}`} className={`${link} break-all`}>{site.email}</a></li>
            <li><a href={site.instagram_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-1 text-white/75 hover:text-gold transition-colors"><Instagram size={18} aria-hidden /> Follow us on Instagram</a></li>
            {site.facebook_url && <li><a href={site.facebook_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-1 text-white/75 hover:text-gold transition-colors"><Facebook size={18} aria-hidden /> Follow us on Facebook</a></li>}
          </ul>
        </div>
      </div>
      <div className="kf-gutter pt-6 pb-14 border-t border-white/15 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-white/65">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <p><Link to="/privacy" className="hover:text-gold underline underline-offset-4">Privacy policy</Link></p>
        <p>Chennai, Tamil Nadu, India</p>
      </div>
    </footer>
  );
}
