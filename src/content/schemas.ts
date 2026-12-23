import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "headline": z.string(),
        "headline2": z.string(),
        "subheadline": z.string(),
        "cta_primary": z.string(),
        "cta_secondary": z.string(),
        "trust_stats": z.array(z.object({
          "id": z.string(),
          "value": z.string(),
          "label": z.string()
        }))
      }),
      "services": z.object({
        "heading": z.string(),
        "subheading": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "description": z.string(),
          "image_slot": z.string()
        }))
      }),
      "why_us": z.object({
        "heading": z.string(),
        "subheading": z.string(),
        "points": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "detail": z.string()
        }))
      }),
      "cta": z.object({
        "heading": z.string(),
        "subheading": z.string()
      })
    }),
    about: z.object({
      "hero": z.object({
        "heading": z.string(),
        "subheading": z.string()
      }),
      "intro": z.object({
        "heading": z.string(),
        "body1": z.string(),
        "body2": z.string(),
        "body3": z.string()
      }),
      "values": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "detail": z.string()
      })),
      "mission": z.object({
        "heading": z.string(),
        "body": z.string()
      })
    }),
    services: z.object({
      "hero": z.object({
        "heading": z.string(),
        "subheading": z.string()
      }),
      "items": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "description": z.string(),
        "image_slot": z.string()
      })),
      "cta": z.object({
        "heading": z.string(),
        "subheading": z.string()
      })
    }),
    projects: z.object({
      "hero": z.object({
        "heading": z.string(),
        "subheading": z.string()
      }),
      "notice": z.string(),
      "items": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "location": z.string(),
        "type": z.string(),
        "status": z.string(),
        "description": z.string(),
        "facts": z.array(z.object({
          "label": z.string(),
          "value": z.string()
        })),
        "nearby": z.array(z.string()),
        "image_slot": z.string()
      })),
      "cta": z.object({
        "heading": z.string(),
        "subheading": z.string()
      })
    }),
    whyus: z.object({
      "hero": z.object({
        "heading": z.string(),
        "subheading": z.string()
      }),
      "intro": z.string(),
      "reasons": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "detail": z.string(),
        "icon": z.string()
      })),
      "cta": z.object({
        "heading": z.string(),
        "subheading": z.string()
      })
    }),
    contact: z.object({
      "hero": z.object({
        "heading": z.string(),
        "subheading": z.string()
      }),
      "form_heading": z.string(),
      "form_subheading": z.string(),
      "whatsapp_label": z.string(),
      "success_message": z.string(),
      "contact_heading": z.string()
    })
  },
  site: z.object({
    "name": z.string(),
    "tagline": z.string(),
    "description": z.string(),
    "phone_mobile": z.string(),
    "phone_landline": z.string(),
    "whatsapp": z.string(),
    "instagram_url": z.string(),
    "facebook_url": z.string(), // links stay hidden while empty
    "udyam_number": z.string(), // Government of India MSME registration
    "ga4_id": z.string(), // Google Analytics stays off while empty
    "about_line": z.string(),
    "email": z.string(),
    "address_line1": z.string(),
    "address_line2": z.string(),
    "address_line3": z.string(),
    "address_line4": z.string(),
    "maps_lat": z.string(),
    "maps_lng": z.string(),
    "maps_url": z.string(),
    "nav": z.array(z.object({
      "id": z.string(),
      "label": z.string(),
      "href": z.string()
    }))
  })
};
export type Schemas = typeof schemas;
