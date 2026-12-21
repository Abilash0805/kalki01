/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional JSON endpoint for the contact form (e.g. a Formspree URL). */
  readonly VITE_CONTACT_ENDPOINT?: string;
  /** Public site URL, used for JSON-LD during prerendering. */
  readonly VITE_PUBLIC_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
