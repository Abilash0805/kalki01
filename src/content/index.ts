/**
 * Site content (formerly the Airo `virtual:content` module).
 * Edit the text here; each block is checked against
 * src/content/schemas.ts while the site is built (src/entry-server.tsx).
 */
import type { z } from 'zod';
import type { Schemas } from './schemas';

/** Gives a block its schema's type; the checking library itself stays out of the site. */
const typed = <T extends z.ZodType>(block: z.infer<T>) => block;
type Page = Schemas['pages'];

export const site = typed<Schemas['site']>({
  "name": "Kalki Foundations",
  "tagline": "BUILDING TRUST, CREATING LEGACY",
  "description": "Creating quality real estate opportunities and building lasting value through transparency, reliability and professional service.",
  "phone_mobile": "+91 9566363601",
  "phone_landline": "044 2238 1138",
  "whatsapp": "+919566363601",
  "instagram_url": "https://www.instagram.com/kalkifoundationssales/",
  "facebook_url": "https://www.facebook.com/people/Kalki-Foundations/61597790692556/",
  "udyam_number": "UDYAM-TN-34-0126673",
  "ga4_id": "",
  "about_line": "Kalki Foundations is a real estate and construction company in Gowrivakkam, Chennai. It sells residential plots and independent villas, builds houses from foundation to finishing, develops land into layouts, and takes on joint ventures with landowners.",
  "email": "kalkifoundationssales@gmail.com",
  "address_line1": "Plot No. 77/78, Flat No. SB2,",
  "address_line2": "B Block, Pioneer Queens Park Apartment,",
  "address_line3": "Velachery Main Road, Gowrivakkam,",
  "address_line4": "Chennai – 600073, Tamil Nadu, India.",
  "maps_lat": "12.921116",
  "maps_lng": "80.165917",
  "maps_url": "https://www.google.com/maps?q=12.921116,80.165917",
  "nav": [
    {
      "id": "n1",
      "label": "Home",
      "href": "/"
    },
    {
      "id": "n2",
      "label": "About Us",
      "href": "/about"
    },
    {
      "id": "n3",
      "label": "Our Services",
      "href": "/services"
    },
    {
      "id": "n4",
      "label": "Our Projects",
      "href": "/projects"
    },
    {
      "id": "n5",
      "label": "Why Choose Us",
      "href": "/why-us"
    },
    {
      "id": "n6",
      "label": "Contact Us",
      "href": "/contact"
    }
  ]
});
export const pages = {
  "about": typed<Page['about']>({
  "hero": {
    "heading": "About Kalki Foundations",
    "subheading": "Based in Chennai, Kalki Foundations is committed to delivering quality real estate developments, residential plots, premium villas and construction services. We believe in transparent dealings, customer satisfaction and building lasting relationships through trust and excellence."
  },
  "intro": {
    "heading": "Who we are",
    "body1": "Kalki Foundations is a Chennai-based real estate and property development company committed to creating quality residential spaces and valuable property opportunities.",
    "body2": "Our foundation is built on trust, transparency and professional integrity. We focus on delivering quality developments while ensuring a smooth and reliable experience for every customer.",
    "body3": "From premium residential plots and independent villas to apartments and construction projects, we bring dedication, quality and commitment to every development."
  },
  "values": [
    {
      "id": "v1",
      "title": "Transparency",
      "detail": "We believe in complete openness in every transaction — no hidden costs, no surprises."
    },
    {
      "id": "v2",
      "title": "Customer Focus",
      "detail": "Every decision we make is guided by what is best for our customers."
    },
    {
      "id": "v3",
      "title": "Quality",
      "detail": "We are committed to delivering the highest standards in every project we undertake."
    },
    {
      "id": "v4",
      "title": "Reliability",
      "detail": "Our customers can count on us to deliver on our commitments, every time."
    },
    {
      "id": "v5",
      "title": "Professional Integrity",
      "detail": "We conduct all our business with the highest levels of professional ethics."
    },
    {
      "id": "v6",
      "title": "Lasting Value",
      "detail": "We focus on creating long-term value for our customers, not just short-term gains."
    }
  ],
  "mission": {
    "heading": "Our mission",
    "body": "To create quality residential developments and meaningful property opportunities through transparency, reliability and professional integrity.\n\nOur mission is to make property ownership a smooth, secure and rewarding experience for every customer while building lasting trust and value."
  }
}),
  "contact": typed<Page['contact']>({
  "hero": {
    "heading": "Let's find the right property for you.",
    "subheading": "Our team is ready to answer your questions and guide you through your property journey."
  },
  "form_heading": "Send us an enquiry",
  "form_subheading": "Fill in the form below and we will get back to you promptly.",
  "whatsapp_label": "WhatsApp Enquiry",
  "success_message": "Thank you for your enquiry! We will get back to you within 24 hours.",
  "contact_heading": "Get in touch"
}),
  "home": typed<Page['home']>({
  "hero": {
    "headline": "Building trust,",
    "headline2": "creating legacy",
    "subheadline": "Kalki Foundations is a real estate and construction company in Chennai, committed to creating quality property opportunities and building lasting value through transparency, reliability and professional service.",
    "cta_primary": "Explore our projects",
    "cta_secondary": "Contact us",
    "trust_stats": [
      {
        "id": "ts1",
        "value": "Quality",
        "label": "Construction"
      },
      {
        "id": "ts2",
        "value": "Transparent",
        "label": "Dealings"
      },
      {
        "id": "ts3",
        "value": "Reliable",
        "label": "Service"
      },
      {
        "id": "ts4",
        "value": "Customer",
        "label": "Focused"
      }
    ]
  },
  "services": {
    "heading": "Our Services",
    "subheading": "Comprehensive real estate and construction solutions tailored for you.",
    "items": [
      {
        "id": "svc1",
        "title": "Residential Plots",
        "description": "Premium residential plots in prime locations across Chennai.\nDTCP / CMDA Approved Projects\nClear Documentation\nWell-Planned Layouts\nExcellent Connectivity",
        "image_slot": "pages/services/residential-plots"
      },
      {
        "id": "svc2",
        "title": "Independent Villas",
        "description": "Experience elegant living with thoughtfully designed independent villas.\nPremium 2 & 3 BHK Villas\nModern Architecture\nQuality Construction\nCustomised Villa Options",
        "image_slot": "pages/services/approved-plots"
      },
      {
        "id": "svc3",
        "title": "Apartments",
        "description": "Discover comfortable urban living with quality residential apartments.\nModern Living Spaces\nSmart Floor Plans\nQuality Construction\nConvenient Locations",
        "image_slot": "pages/services/construction"
      }
    ]
  },
  "why_us": {
    "heading": "Why choose Kalki Foundations",
    "subheading": "We believe every property transaction should be built on trust, clarity and commitment.",
    "points": [
      {
        "id": "w1",
        "title": "Transparent Dealings",
        "detail": "No hidden charges. Every transaction is clear, documented and honest."
      },
      {
        "id": "w2",
        "title": "Customer Satisfaction",
        "detail": "Your satisfaction is our measure of success — we go the extra mile."
      },
      {
        "id": "w3",
        "title": "Quality Commitment",
        "detail": "We never compromise on construction quality or material standards."
      },
      {
        "id": "w4",
        "title": "Reliable Service",
        "detail": "Consistent, dependable service from first enquiry to final handover."
      },
      {
        "id": "w5",
        "title": "Professional Guidance",
        "detail": "Expert advice at every step to help you make the right decision."
      },
      {
        "id": "w6",
        "title": "Long-term Relationships",
        "detail": "We build relationships that last well beyond the sale."
      }
    ]
  },
  "cta": {
    "heading": "Let's find the right property for you.",
    "subheading": "Our team is here to help you find the perfect property with trust, transparency and professional guidance."
  }
}),
  "projects": typed<Page['projects']>({
  "hero": {
    "heading": "Our ongoing projects",
    "subheading": "Explore our ongoing residential developments across Chennai, thoughtfully planned to offer quality plots, reliable documentation and excellent investment opportunities."
  },
  "notice": "Project details, photographs and specifications will be updated as projects are confirmed and verified. Contact us to enquire about current and upcoming projects.",
  "items": [
    {
      "id": "sri-ram-garden",
      "name": "Sri Ram Garden",
      "location": "Padappai, Chennai",
      "type": "Residential plots",
      "status": "Launched",
      "description": "A well-planned residential layout in Padappai. Choose your preferred plot size and customise your dream villa to match your lifestyle and budget.",
      "facts": [
        {
          "label": "Total plots",
          "value": "32"
        },
        {
          "label": "Registration",
          "value": "Ready to register"
        },
        {
          "label": "Construction",
          "value": "Ready to start"
        },
        {
          "label": "DTCP approval no.",
          "value": "63/2024"
        },
        {
          "label": "RERA registration no.",
          "value": "TN/1/LAYOUT/2918/2024"
        }
      ],
      "nearby": [],
      "image_slot": "pages/home/project-1"
    },
    {
      "id": "kothari-nagar",
      "name": "Kothari Nagar",
      "location": "Hasthinapuram, Chrompet, Chennai",
      "type": "Residential plots & villas",
      "status": "Launched",
      "description": "A strategically connected residential location with well-demarcated plots and essential infrastructure, just a short walk from Zion International School, Sembakkam.",
      "facts": [
        {
          "label": "Total plots",
          "value": "30"
        },
        {
          "label": "Plots from",
          "value": "₹81 lakhs"
        },
        {
          "label": "3BHK villas from",
          "value": "₹1.29 crore"
        },
        {
          "label": "Construction",
          "value": "Ready to start"
        },
        {
          "label": "RERA registration no.",
          "value": "TN RERA/29/LO/2627/2026"
        }
      ],
      "nearby": [
        "Hasthinapuram",
        "Kovilambakkam",
        "Nanmangalam",
        "Chrompet",
        "Sembakkam"
      ],
      "image_slot": "pages/home/project-2"
    },
    {
      "id": "kalki-avenue-1",
      "name": "Kalki Avenue - 1",
      "location": "Puthur, Nedungundram, Chennai",
      "type": "Residential Plots & Villas",
      "status": "Enquire for details",
      "description": "Residential plots and villas in Puthur, Nedungundram, conveniently located within walking distance of the Tambaram Eastern Bypass. An ideal location to build your dream home or make a valuable real estate investment.",
      "facts": [
        {
          "label": "Available plots",
          "value": "Enquire for details"
        },
        {
          "label": "Approval",
          "value": "CMDA Approved"
        },
        {
          "label": "CMDA Approval No.",
          "value": "PPL: 31/2025"
        },
        {
          "label": "D.Dis No.",
          "value": "2597/2025"
        }
      ],
      "nearby": [],
      "image_slot": "pages/home/project-4"
    },
    {
      "id": "kalki-avenue-ii",
      "name": "Kalki Avenue II",
      "location": "Guduvanchery, Chennai",
      "type": "Residential plots",
      "status": "Enquire for details",
      "description": "Residential plots in Guduvanchery Village, conveniently located near Guduvanchery bus and railway stations. Build your dream home to your own preferences and specifications.",
      "facts": [
        {
          "label": "Available plots",
          "value": "4"
        },
        {
          "label": "Approval",
          "value": "DTCP approved"
        },
        {
          "label": "DTCP approval no.",
          "value": "ம.வ.ந.ஊ.இ.எண்: 428/98"
        }
      ],
      "nearby": [],
      "image_slot": "pages/home/project-3"
    }
  ],
  "cta": {
    "heading": "Interested in our projects?",
    "subheading": "Contact us for verified project details, current availability and pricing."
  }
}),
  "services": typed<Page['services']>({
  "hero": {
    "heading": "Our Services",
    "subheading": "Comprehensive real estate and construction solutions in Chennai — delivered with transparency and professionalism."
  },
  "items": [
    {
      "id": "residential-plots",
      "title": "Residential Plots",
      "description": "We offer premium residential plots in well-connected locations across Chennai and surrounding areas. Each plot is carefully selected for accessibility, infrastructure and future value.",
      "image_slot": "pages/services/residential-plots"
    },
    {
      "id": "approved-plots",
      "title": "CMDA / DTCP Approved Plots",
      "description": "We facilitate the purchase of plots with CMDA and DTCP approvals, ensuring complete legal clarity and peace of mind for buyers. All approval details are verified and disclosed transparently.",
      "image_slot": "pages/services/approved-plots"
    },
    {
      "id": "house-construction",
      "title": "Residential Building Construction",
      "description": "From foundation to finishing, we manage the complete construction of residential homes. Our construction process is transparent, quality-driven and delivered on schedule.",
      "image_slot": "pages/services/construction"
    },
    {
      "id": "land-development",
      "title": "Land Development",
      "description": "We undertake comprehensive land development projects — from site assessment and planning to infrastructure development and layout formation.",
      "image_slot": "pages/services/land-development"
    },
    {
      "id": "joint-venture",
      "title": "Joint Venture Projects",
      "description": "We partner with landowners and investors for mutually beneficial joint venture development projects, bringing professional management and transparent execution to every collaboration.",
      "image_slot": "pages/services/joint-venture"
    },
    {
      "id": "consultation",
      "title": "Real Estate Consultation",
      "description": "Our experienced team provides honest, professional guidance on property investment, site selection, legal due diligence and market insights — helping you make informed decisions.",
      "image_slot": "pages/services/consultation"
    }
  ],
  "cta": {
    "heading": "Interested in any of our services?",
    "subheading": "Connect with us today for a no-obligation consultation. Our team is ready to help."
  }
}),
  "whyus": typed<Page['whyus']>({
  "hero": {
    "heading": "Why choose Kalki Foundations",
    "subheading": "We are committed to making your property journey transparent, reliable and rewarding."
  },
  "intro": "At Kalki Foundations, we understand that buying property is one of the most significant decisions of your life. That is why we have built our entire business around the values that matter most to our customers.",
  "reasons": [
    {
      "id": "r1",
      "title": "Transparent Dealings",
      "detail": "We believe in complete openness in every transaction. No hidden charges, no misleading information — just clear, honest communication from start to finish.",
      "icon": "shield"
    },
    {
      "id": "r2",
      "title": "Customer Satisfaction",
      "detail": "Your satisfaction is our measure of success. We listen carefully to your needs and work tirelessly to ensure you are completely happy with your property decision.",
      "icon": "heart"
    },
    {
      "id": "r3",
      "title": "Quality Commitment",
      "detail": "We never compromise on quality — whether it is the materials we use, the plots we offer, or the service we provide. Quality is non-negotiable at Kalki Foundations.",
      "icon": "star"
    },
    {
      "id": "r4",
      "title": "Reliable Service",
      "detail": "Consistency and dependability define how we work. From your first enquiry to the final handover, you can count on us to be there every step of the way.",
      "icon": "check"
    },
    {
      "id": "r5",
      "title": "Professional Guidance",
      "detail": "Our experienced team provides honest, expert advice to help you navigate the property market with confidence — from site selection to legal due diligence.",
      "icon": "users"
    },
    {
      "id": "r6",
      "title": "Long-term Relationships",
      "detail": "Every decision we make is guided by what is best for our customers. We build long-term relationships, not just one-time transactions.",
      "icon": "handshake"
    }
  ],
  "cta": {
    "heading": "Ready to start your property journey?",
    "subheading": "Contact us today and experience the Kalki Foundations difference."
  }
}),
};

export const about = pages.about;
export const contact = pages.contact;
export const home = pages.home;
export const projects = pages.projects;
export const services = pages.services;
export const whyus = pages.whyus;
