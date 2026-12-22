import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="min-h-[100svh] bg-umber text-white kf-gutter flex flex-col justify-end pt-40 pb-20">
      <h1 className="kf-display mb-6">Nothing built here yet</h1>
      <p className="text-lg text-white/75 max-w-xl mb-9">The page you're looking for doesn't exist or has moved.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/" className="kf-btn kf-btn-gold">Go to the home page <ArrowUpRight size={18} className="kf-arrow" /></Link>
        <Link to="/projects" className="kf-btn kf-btn-line-light">See our projects</Link>
      </div>
    </main>
  );
}
