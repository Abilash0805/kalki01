/**
 * Text for each project's own page (/projects/<id>). Only facts already on the posters or
 * given by the company: keep them in step with src/content/index.ts.
 */
import type { Faq } from './faqs';

export interface ProjectPageText {
  heading: string;
  title: string;
  description: string;
  /** Answers "what is this project?" on its own, in two or three sentences. */
  summary: string;
  questions: Faq[];
}

export const projectPages: Record<string, ProjectPageText> = {
  'sri-ram-garden': {
    heading: 'Sri Ram Garden, plots in Padappai',
    title: 'Sri Ram Garden: DTCP Approved Plots in Padappai, Chennai',
    description: 'Sri Ram Garden is a 32-plot residential layout in Padappai, DTCP approved and RERA registered, ready to register and build on. Call +91 9566363601.',
    summary: 'Sri Ram Garden is a residential layout of 32 plots in Padappai, Chennai, by Kalki Foundations. It has DTCP approval no. 63/2024 and RERA registration no. TN/1/LAYOUT/2918/2024. The plots are ready to register, and you can start building your villa straight away.',
    questions: [
      { q: 'Is Sri Ram Garden in Padappai approved?', a: 'Yes. Sri Ram Garden has DTCP approval no. 63/2024 and RERA registration no. TN/1/LAYOUT/2918/2024. The layout has 32 plots and is ready to register.' },
      { q: 'Can I choose the plot size and the villa design?', a: 'Yes. You choose the plot size you prefer, and the villa can be customised to your lifestyle and budget.' },
      { q: 'What is the price of a plot at Sri Ram Garden?', a: 'The price depends on the plot you choose. Call or WhatsApp +91 9566363601 for the current price and the plots still available.' },
    ],
  },
  'kothari-nagar': {
    heading: 'Kothari Nagar, plots and villas near Chrompet',
    title: 'Kothari Nagar: Plots & Villas in Hasthinapuram, Chrompet',
    description: 'Kothari Nagar in Hasthinapuram, near Chrompet: residential plots from ₹81 lakhs and 3BHK independent villas from ₹1.29 crore. RERA registered.',
    summary: 'Kothari Nagar is a 30-plot residential layout in Hasthinapuram, near Chrompet, Chennai, by Kalki Foundations. Residential plots start from ₹81 lakhs and 3BHK independent villas from ₹1.29 crore. Its RERA registration no. is TN RERA/29/LO/2627/2026, and construction can start now.',
    questions: [
      { q: 'How much does a plot or villa cost at Kothari Nagar?', a: 'Residential plots start from ₹81 lakhs and 3BHK independent villas from ₹1.29 crore. Call +91 9566363601 for the price of a particular plot.' },
      { q: 'Is Kothari Nagar in Hasthinapuram RERA registered?', a: 'Yes. Kothari Nagar has RERA registration no. TN RERA/29/LO/2627/2026. It has 30 plots and is a short walk from Zion International School, Sembakkam.' },
      { q: 'Which areas are close to Kothari Nagar?', a: 'Kothari Nagar is in Hasthinapuram and connects to Kovilambakkam, Nanmangalam, Chrompet and Sembakkam. Zion International School, Sembakkam is a short walk away.' },
    ],
  },
  'kalki-avenue-1': {
    heading: 'Kalki Avenue - 1, plots and villas in Nedungundram',
    title: 'Kalki Avenue - 1: CMDA Approved Plots in Nedungundram',
    description: 'Kalki Avenue - 1 in Puthur, Nedungundram: CMDA approved residential plots and villas, 450 metres from the Tambaram Eastern Bypass. Call +91 9566363601.',
    summary: 'Kalki Avenue - 1 offers residential plots and villas in Puthur, Nedungundram, Chennai, 450 metres from the Tambaram Eastern Bypass. It is CMDA approved, with approval no. PPL: 31/2025 and D.Dis no. 2597/2025. The layout has 20 feet wide roads. Enquire for the plots available now.',
    questions: [
      { q: 'Is Kalki Avenue - 1 in Nedungundram CMDA approved?', a: 'Yes. Kalki Avenue - 1, in Puthur, Nedungundram, has CMDA approval no. PPL: 31/2025 and D.Dis no. 2597/2025.' },
      { q: 'How far is Kalki Avenue - 1 from the Eastern Bypass?', a: 'It is 450 metres from the Tambaram Eastern Bypass, which is within walking distance.' },
      { q: 'Which plots are available at Kalki Avenue - 1?', a: 'Availability changes as plots are booked. Call or WhatsApp +91 9566363601 for the plots open today and their prices.' },
    ],
  },
  'kalki-avenue-ii': {
    heading: 'Kalki Avenue II, plots in Guduvanchery',
    title: 'Kalki Avenue II: DTCP Approved Plots in Guduvanchery',
    description: 'Kalki Avenue II in Guduvanchery Village: DTCP approved residential plots near the Guduvanchery bus and railway stations. Call +91 9566363601.',
    summary: 'Kalki Avenue II is a DTCP approved residential plot project in Guduvanchery Village, by Kalki Foundations. It is near both the Guduvanchery bus and railway stations and has 4 plots available. You can build your home to your own preferences and specifications.',
    questions: [
      { q: 'Is Kalki Avenue II close to Guduvanchery railway station?', a: 'Yes. Kalki Avenue II, in Guduvanchery Village, is near both the Guduvanchery railway station and bus station.' },
      { q: 'Is Kalki Avenue II approved?', a: 'Yes. It is DTCP approved, with approval no. ம.வ.ந.ஊ.இ.எண்: 428/98.' },
      { q: 'What is the price of a plot at Kalki Avenue II?', a: 'Call or WhatsApp +91 9566363601 for the current price and to confirm which of the 4 plots are still open.' },
    ],
  },
};
