/// <reference types="vite/client" />
/// <reference path="./federation.d.ts" />

declare module 'eslint-plugin-jsx-a11y';

interface ImportMetaEnv {
  readonly VITE_WS_URL?: string;
  readonly VITE_WS_URL_FAKE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string;
  }
}

export {};
