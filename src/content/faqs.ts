/**
 * Questions and answers shown on the pages, and given to search engines and AI assistants
 * as FAQ data (src/lib/seo.ts). Keep each answer able to stand on its own, and keep the
 * prices and approval numbers in step with the project posters and src/content/index.ts.
 */
export interface Faq {
  q: string;
  a: string;
}

export const faqs: Record<string, Faq[]> = {
  '/': [
    {
      q: 'What does Kalki Foundations do?',
      a: 'Kalki Foundations is a real estate and construction company based in Gowrivakkam, Chennai. We offer residential plots, independent villas and apartments, build houses from foundation to finishing, develop land into layouts, and take on joint ventures with landowners.',
    },
    {
      q: 'Where in Chennai are your plots?',
      a: 'Our current projects are Sri Ram Garden in Padappai, Kothari Nagar in Hasthinapuram near Chrompet, Kalki Avenue - 1 in Puthur, Nedungundram, and Kalki Avenue II in Guduvanchery.',
    },
    {
      q: 'How much does a plot or villa cost?',
      a: 'At Kothari Nagar, residential plots start from ₹81 lakhs and 3BHK independent villas from ₹1.29 crore. For Sri Ram Garden, Kalki Avenue - 1 and Kalki Avenue II, call +91 9566363601 for the current price and the plots still available.',
    },
    {
      q: 'Can you build a house on the plot I buy?',
      a: 'Yes. We manage the complete construction of residential homes, from foundation to finishing. At Sri Ram Garden you can choose your plot size and customise the villa to suit your lifestyle and budget.',
    },
    {
      q: 'What is the difference between CMDA and DTCP approval?',
      a: 'Both are planning approvals for land in Tamil Nadu. CMDA, the Chennai Metropolitan Development Authority, approves layouts inside the Chennai Metropolitan Area. DTCP, the Directorate of Town and Country Planning, approves layouts in the rest of the state. Which one applies depends on where the plot is.',
    },
    {
      q: 'How do I arrange a visit or speak to someone?',
      a: 'Call or WhatsApp +91 9566363601, call our landline on 044 2238 1138, or send an enquiry from the contact page. Our office is at Pioneer Queens Park Apartment, Velachery Main Road, Gowrivakkam, Chennai 600073.',
    },
  ],
  '/services': [
    {
      q: 'Do you take on joint ventures with landowners in Chennai?',
      a: 'Yes. We partner with landowners and investors on joint venture developments, and bring the professional management and execution to the project.',
    },
    {
      q: 'What is included in your house construction service?',
      a: 'We manage the complete construction of a residential home, from the foundation through to the finishing work.',
    },
    {
      q: 'Can you help me check a property before I buy it?',
      a: 'Yes. Our consultation covers property investment, site selection, legal due diligence and market insights. The first consultation carries no obligation.',
    },
    {
      q: 'What does land development involve?',
      a: 'It covers everything needed to turn land into a usable layout: site assessment, planning, infrastructure development and forming the layout itself.',
    },
  ],
  '/projects': [
    {
      q: 'Which Kalki Foundations projects are open now?',
      a: 'Four: Sri Ram Garden in Padappai, Kothari Nagar in Hasthinapuram near Chrompet, Kalki Avenue - 1 in Puthur, Nedungundram, and Kalki Avenue II in Guduvanchery. Call +91 9566363601 for the plots available today.',
    },
    {
      q: 'Are your projects CMDA, DTCP or RERA approved?',
      a: 'Sri Ram Garden is DTCP approved and RERA registered. Kothari Nagar is RERA registered. Kalki Avenue - 1 is CMDA approved. Kalki Avenue II is DTCP approved. The approval numbers are listed with each project on this page.',
    },
    {
      q: 'How can I check a RERA number myself?',
      a: 'Search for the registration number on the Tamil Nadu Real Estate Regulatory Authority website, rera.tn.gov.in, which lists registered projects across the state.',
    },
  ],
};
