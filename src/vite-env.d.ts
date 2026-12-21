/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Formspree form ID for the contact form (the part after /f/ in https://formspree.io/f/<id>). */
  readonly VITE_FORMSPREE_FORM_ID?: string;
  /** Public site URL, used for JSON-LD during prerendering. */
  readonly VITE_PUBLIC_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
