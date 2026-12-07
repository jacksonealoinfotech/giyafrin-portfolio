/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production' | 'test';
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_AUTH_STRATEGY?: 'cookie' | 'bearer';
  readonly VITE_ENABLE_MOCK_API?: string;
  readonly VITE_ENABLE_REGISTRATION?: string;
  readonly VITE_ENABLE_DEVTOOLS?: string;
  /** Optional form endpoint (Formspree, Basin, own API). Without it the contact form opens the visitor's email app. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
