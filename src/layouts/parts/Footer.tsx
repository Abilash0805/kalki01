import { Link } from 'react-router';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { site } from '@/content';
import { mediaUrl } from '@/lib/media';

export default function Footer() {
  return (
    <footer className="bg-[hsl(var(--footer-bg))] text-white/80">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="lg:col-span-1">
          <img
            src={mediaUrl('logo/horizontal')}
            alt="Kalki Foundations"
            className="block h-auto max-h-24 md:max-h-28 w-auto max-w-[320px] object-contain mb-5" />
          
          <p style={{ whiteSpace: 'pre-line' }} className="text-sm leading-relaxed text-white/60">{site.description}</p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white font-bold text-xs tracking-widest uppercase mb-5">Quick Links</h3>
          <ul className="space-y-3">
            <li><Link to="/" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[0].label}</Link></li>
            <li><Link to="/about" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[1].label}</Link></li>
            <li><Link to="/services" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[2].label}</Link></li>
            <li><Link to="/projects" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[3].label}</Link></li>
            <li><Link to="/why-us" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[4].label}</Link></li>
            <li><Link to="/contact" className="text-sm text-white/60 hover:text-[hsl(var(--primary))] transition-colors">{site.nav[5].label}</Link></li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 className="text-white font-bold text-xs tracking-widest uppercase mb-5">Our Services</h3>
          <ul className="space-y-3 text-sm text-white/60">
            <li>Residential Plots</li>
            <li>CMDA / DTCP Approved Plots</li>
            <li>Residential Construction</li>
            <li>Land Development</li>
            <li>Joint Venture Projects</li>
            <li>Real Estate Consultation</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-bold text-xs tracking-widest uppercase mb-5">Contact Us</h3>
          <ul className="space-y-4">
            <li className="flex gap-3 items-start text-sm text-white/60">
              <MapPin size={14} className="mt-0.5 shrink-0 text-[hsl(var(--primary))]" />
              <div>
                <p style={{ whiteSpace: 'pre-line' }}>{site.address_line1}</p>
                <p style={{ whiteSpace: 'pre-line' }}>{site.address_line2}</p>
                <p style={{ whiteSpace: 'pre-line' }}>{site.address_line3}</p>
                <p style={{ whiteSpace: 'pre-line' }}>{site.address_line4}</p>
                <a href={site.maps_url} target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--primary))] hover:underline text-xs mt-1 inline-block">View on Google Maps →</a>
              </div>
            </li>
            <li className="flex gap-3 items-center text-sm text-white/60">
              <Phone size={14} className="shrink-0 text-[hsl(var(--primary))]" />
              <div className="flex flex-col gap-0.5">
                <a style={{ whiteSpace: 'pre-line' }} href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className="hover:text-[hsl(var(--primary))] transition-colors">{site.phone_mobile}</a>
                <a style={{ whiteSpace: 'pre-line' }} href={`tel:${site.phone_landline.replace(/\s/g, '')}`} className="hover:text-[hsl(var(--primary))] transition-colors">{site.phone_landline}</a>
              </div>
            </li>
            <li className="flex gap-3 items-center text-sm text-white/60">
              <Mail size={14} className="shrink-0 text-[hsl(var(--primary))]" />
              <a style={{ whiteSpace: 'pre-line' }} href={`mailto:${site.email}`} className="hover:text-[hsl(var(--primary))] transition-colors break-all">{site.email}</a>
            </li>
            <li>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs font-bold tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                
                <MessageCircle size={14} />
                WhatsApp Enquiry
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Chennai, Tamil Nadu, India.</p>
        </div>
      </div>
    </footer>);

}
