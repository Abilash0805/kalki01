import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import PageHero from '@/components/motion/PageHero';
import PhotoFrame from '@/components/motion/PhotoFrame';
import ScrollWords from '@/components/motion/ScrollWords';
import { about, home, projects, site } from '@/content';

export default function AboutPage() {
  const [mission, ...missionRest] = about.mission.body.split('\n\n');
  return (
    <>
      <main>
        <PageHero heading={about.hero.heading} subheading={about.hero.subheading} scene="tower" />

        <section className="kf-gutter kf-section grid gap-12 lg:grid-cols-2 lg:gap-20 items-center">
          <PhotoFrame slot="pages/about/team" alt="Three colleagues reviewing plans together at a table" />
          <div>
            <h2 className="kf-h2 text-ink mb-8">{about.intro.heading}</h2>
            <div className="space-y-5 text-lg text-ink/75 leading-relaxed max-w-xl">
              <p>{about.intro.body1}</p>
              <p>{about.intro.body2}</p>
              <p>{about.intro.body3}</p>
            </div>
          </div>
        </section>

        <section className="kf-gutter pb-20 md:pb-32">
          <h2 className="kf-h3 text-ink mb-5">Kalki Foundations at a glance</h2>
          <p className="text-lg text-ink/75 leading-relaxed max-w-3xl mb-9">{site.about_line}</p>
          <dl className="border-b border-ink/15">
            {[
              ['Office', `${site.address_line1} ${site.address_line2} ${site.address_line3} ${site.address_line4}`],
              ['Phone', `${site.phone_mobile}, ${site.phone_landline}`],
              ['Email', site.email],
              ['MSME (Udyam) no.', site.udyam_number],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 border-t border-ink/15 py-4 md:grid-cols-[14rem_1fr]">
                <dt className="text-ink/70">{k}</dt>
                <dd className="font-semibold text-ink break-words">{v}</dd>
              </div>
            ))}
            <div className="grid gap-1 border-t border-ink/15 py-4 md:grid-cols-[14rem_1fr]">
              <dt className="text-ink/70">Current projects</dt>
              <dd><ul className="space-y-1">{projects.items.map((p) => <li key={p.id}><Link to={`/projects/${p.id}`} className="font-semibold text-ink underline underline-offset-4 hover:text-ochre">{p.name}</Link>, {p.location}</li>)}</ul></dd>
            </div>
          </dl>
        </section>

        <section className="bg-umber text-white">
          <div className="kf-gutter kf-section">
            <h2 className="kf-h3 text-gold mb-7">{about.mission.heading}</h2>
            <ScrollWords text={mission} className="text-[clamp(1.6rem,3.7vw,3.4rem)] leading-[1.18] tracking-[-0.03em] font-medium max-w-[21em]" />
            {missionRest.map((m) => <p key={m} className="text-lg text-white/75 leading-relaxed max-w-2xl mt-10">{m}</p>)}
          </div>
        </section>

        <section className="kf-gutter kf-section">
          <h2 className="kf-h2 text-ink mb-12 md:mb-16">Our core values</h2>
          <dl className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10">
            {about.values.map((v) => (
              <div key={v.id} className="border-t border-ink/20 pt-6 pb-12">
                <dt className="kf-h3 !text-2xl text-ink mb-3">{v.title}</dt>
                <dd className="text-lg text-ink/70 leading-relaxed">{v.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <CtaBand heading={home.cta.heading} subheading={home.cta.subheading} />
      </main>
    </>
  );
}
