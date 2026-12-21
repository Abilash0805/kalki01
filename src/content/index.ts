/**
 * Site content (formerly the Airo `virtual:content` module).
 * Edit the text here; each block is validated against src/content/schemas.ts.
 */
import { schemas } from './schemas';

export const site = schemas.site.parse({
  "name": "Kalki Foundations",
  "tagline": "BUILDING TRUST, CREATING LEGACY",
  "description": "Creating quality real estate opportunities and building lasting value through transparency, reliability and professional service.",
  "phone_mobile": "+91 9566363601",
  "phone_landline": "044 2238 1138",
  "whatsapp": "+919566363601",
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
  "about": schemas.pages.about.parse({
  "hero": {
    "heading": "About Kalki Foundations",
    "subheading": "\"Based in Chennai, Kalki Foundations is committed to delivering quality real estate developments, residential plots, premium villas and construction services. We believe in transparent dealings, customer satisfaction and building lasting relationships through trust and excellence.\""
  },
  "intro": {
    "heading": "Who We Are",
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
    "heading": "Our Mission",
    "body": "To create quality residential developments and meaningful property opportunities through transparency, reliability and professional integrity.\n\nOur mission is to make property ownership a smooth, secure and rewarding experience for every customer while building lasting trust and value."
  }
}),
  "contact": schemas.pages.contact.parse({
  "hero": {
    "heading": "LET'S FIND THE RIGHT PROPERTY FOR YOU.",
    "subheading": "Our team is ready to answer your questions and guide you through your property journey."
  },
  "form_heading": "Send Us an Enquiry",
  "form_subheading": "Fill in the form below and we will get back to you promptly.",
  "whatsapp_label": "WhatsApp Enquiry",
  "success_message": "Thank you for your enquiry! We will get back to you within 24 hours.",
  "contact_heading": "Get in Touch"
}),
  "home": schemas.pages.home.parse({
  "hero": {
    "headline": "BUILDING TRUST,",
    "headline2": "CREATING LEGACY",
    "subheadline": "Kalki Foundations is committed to creating quality real estate opportunities and building lasting value through transparency, reliability and professional service.",
    "cta_primary": "EXPLORE OUR PROJECTS",
    "cta_secondary": "CONTACT US",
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
        "title": "INDEPENDENT VILLAS",
        "description": "Experience elegant living with thoughtfully designed independent villas.\nPremium 2 & 3 BHK Villas\nModern Architecture\nQuality Construction\nCustomised Villa Options",
        "image_slot": "pages/services/approved-plots"
      },
      {
        "id": "svc3",
        "title": "APARTMENTS",
        "description": "Discover comfortable urban living with quality residential apartments.\nModern Living Spaces\nSmart Floor Plans\nQuality Construction\nConvenient Locations",
        "image_slot": "pages/services/construction"
      }
    ]
  },
  "why_us": {
    "heading": "Why Choose Kalki Foundations",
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
    "heading": "Let's Find the Right Property for You.",
    "subheading": "Our team is here to help you find the perfect property with trust, transparency and professional guidance."
  }
}),
  "projects": schemas.pages.projects.parse({
  "hero": {
    "heading": "Our ongoing\n Projects",
    "subheading": "\"Explore our ongoing residential developments across Chennai, thoughtfully planned to offer quality plots, reliable documentation and excellent investment opportunities.\""
  },
  "notice": "Project details, photographs and specifications will be updated as projects are confirmed and verified. Contact us to enquire about current and upcoming projects.",
  "items": [
    {
      "id": "prj1",
      "name": "Sri Ram Garden",
      "location": "Padappai, Chennai",
      "type": "PADAPPAI.CHENNAI",
      "status": "Enquire for Details",
      "description": "A THOUGHTFULLY PLANNED RESIDENTIAL LAYOUT IN PADAPPAI, CHENNAI\n\nDiscover the perfect place to build your dream home with a well-planned residential layout in Padappai.\n\nPROJECT DETAILS\n\n- Total Plots: 32\n\n- Project Status: Launched\n\n- Registration: Ready to Register\n\n- Construction: Ready to Start Construction\n\n- DTCP Approval No.: 63/2024\n\n- RERA Registration No.: TN/1/LAYOUT/2918/2024\n\nChoose your preferred plot size and customise your dream villa to match your lifestyle and budget.\n\nYour Dream Home Begins Here!\n\nContact us today for current plot availability, sizes and pricing.\n\nKALKI FOUNDATIONS\n\nBuilding Trust, Creating Legacy.",
      "image_slot": "pages/home/project-1"
    },
    {
      "id": "prj2",
      "name": "kothari nagar",
      "location": "Hasthinapuram, Chrompet,  Chennai",
      "type": "HAsthinapuram.chrompet",
      "status": "Enquire for Details",
      "description": "A WELL-PLANNED LAND DEVELOPMENT PROJECT\n\nDiscover a great opportunity to own a plot in a strategically connected residential location, featuring well-demarcated plots and essential infrastructure.\n\nYour Space. Your Style. Your Budget.\n\nConveniently connected to:\n\n- Hasthinapuram\n\n- Kovilambakkam\n\n- Nanmangalam\n\n- Chrompet\n\n- Sembakkam\n\nPROJECT HIGHLIGHTS\n\n- Landmark: Just a short walk from Zion International School, Sembakkam\n\n- Total Plots: 30\n\n- Project Status: Launched\n\n- Construction: Ready to Start Construction\n\n- RERA Registration No.: TN RERA/29/LO/2627/2026\n\nChoose your ideal plot and create a home that perfectly matches your lifestyle and budget.\n\nContact us today for complete project details, plot availability, sizes and pricing.\n\nKALKI FOUNDATIONS\n\nBuilding Trust, Creating Legacy.",
      "image_slot": "pages/home/project-2"
    },
    {
      "id": "prj3",
      "name": "Kalki avenue II",
      "location": "Guduvanchery, Chennai",
      "type": "Guduvanchery",
      "status": "Enquire for Details",
      "description": "QUALITY RESIDENTIAL PLOTS IN   GUDUVANCHERY\n\nDiscover the perfect opportunity to own a residential plot in Guduvanchery Village, conveniently located near Guduvanchery Bus & Railway Stations .\n\nA thoughtfully planned location offering an opportunity to build your dream home according to your preferences and specifications.\n\nPROJECT HIGHLIGHTS\n\n- Location:  Guduvanchery\n\n- Total Available Plots: 4\n\n- Approval: DTCP Approved\n\n- DTCP Approval No.: ம.வ.ந.ஊ.இ.எண்: 428/98\n\nChoose your ideal plot and create a home that reflects your lifestyle, needs and budget.\n\nContact us today to learn more about this project, available plots, pricing and upcoming developments.\n\nKALKI FOUNDATIONS\n\nBuilding Trust, Creating Legacy.",
      "image_slot": "pages/home/project-3"
    }
  ],
  "cta": {
    "heading": "Interested in Our Projects?",
    "subheading": "Contact us for verified project details, current availability and pricing."
  }
}),
  "services": schemas.pages.services.parse({
  "hero": {
    "heading": "Our Services",
    "subheading": "Comprehensive real estate and construction solutions — delivered with transparency and professionalism."
  },
  "items": [
    {
      "id": "s1",
      "title": "Residential Plots",
      "description": "We offer premium residential plots in well-connected locations across Chennai and surrounding areas. Each plot is carefully selected for accessibility, infrastructure and future value.",
      "image_slot": "pages/services/residential-plots"
    },
    {
      "id": "s2",
      "title": "CMDA / DTCP Approved Plots",
      "description": "We facilitate the purchase of plots with CMDA and DTCP approvals, ensuring complete legal clarity and peace of mind for buyers. All approval details are verified and disclosed transparently.",
      "image_slot": "pages/services/approved-plots"
    },
    {
      "id": "s3",
      "title": "Residential Building Construction",
      "description": "From foundation to finishing, we manage the complete construction of residential homes. Our construction process is transparent, quality-driven and delivered on schedule.",
      "image_slot": "pages/services/construction"
    },
    {
      "id": "s4",
      "title": "Land Development",
      "description": "We undertake comprehensive land development projects — from site assessment and planning to infrastructure development and layout formation.",
      "image_slot": "pages/services/land-development"
    },
    {
      "id": "s5",
      "title": "Joint Venture Projects",
      "description": "We partner with landowners and investors for mutually beneficial joint venture development projects, bringing professional management and transparent execution to every collaboration.",
      "image_slot": "pages/services/joint-venture"
    },
    {
      "id": "s6",
      "title": "Real Estate Consultation",
      "description": "Our experienced team provides honest, professional guidance on property investment, site selection, legal due diligence and market insights — helping you make informed decisions.",
      "image_slot": "pages/services/consultation"
    }
  ],
  "cta": {
    "heading": "Interested in Any of Our Services?",
    "subheading": "Connect with us today for a no-obligation consultation. Our team is ready to help."
  }
}),
  "whyus": schemas.pages.whyus.parse({
  "hero": {
    "heading": "Why Choose Kalki Foundations",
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
      "title": "LONG-TERM relationships",
      "detail": "Every decision we make is guided by what is best for our customers. We build long-term relationships, not just one-time transactions.",
      "icon": "handshake"
    }
  ],
  "cta": {
    "heading": "Ready to Start Your Property Journey?",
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
