/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { Plugin } from 'rollup';
import type { UserConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';
const __dirname = dirname(fileURLToPath(import.meta.url));
const vitestSetupPath = join(__dirname, 'vitest.setup.ts');

export const vitestSharedConfig = {
  environment: 'jsdom',
  setupFiles: [vitestSetupPath],
  include: ['src/**/_tests_/**/*.test.{ts,tsx}'],
  css: true,
  testTimeout: 10_000,
  hookTimeout: 5_000,
  coverage: {
    provider: 'v8' as const,
    include: ['src/**/*.{ts,tsx}'],
    exclude: [
      'src/**/_tests_/**',
      'src/**/*.test.{ts,tsx}',
      'src/**/*.d.ts',
      'src/vite-env.d.ts',
      'src/**/index.ts',
      'src/test-utils/**',
    ],
    reporter: ['text', 'text-summary', 'html'],
    all: true,
    thresholds: {
      lines: 50,
      functions: 50,
      branches: 40,
      statements: 50,
    },
  },
};

const SHARED_DEFAULTS: Record<string, string> = {
  react: '18.2.0',
  'react-dom': '18.2.0',
  'react-redux': '9.2.0',
  '@reduxjs/toolkit': '2.5.0',
  'react-router-dom': '6.30.3',
  mitt: '3.0.1',
};

export const createFederationShared = (deps: Record<string, string> = {}) =>
  Object.fromEntries(
    Object.entries(SHARED_DEFAULTS).map(([pkg, fallback]) => [
      pkg,
      { singleton: true, requiredVersion: deps[pkg] ?? fallback },
    ])
  );

export const defaultPorts = { host: 5173, chat: 5001, news: 5002, home: 5003 } as const;

export const REMOTES = ['chat', 'news', 'home'] as const;
export type RemoteName = (typeof REMOTES)[number];

const RESOLVE_ALIAS_ENTRIES: Array<[string, string]> = [
  ['$components', 'src/components'],
  ['$constants', 'src/constants'],
  ['$hooks', 'src/hooks'],
  ['$pages', 'src/pages'],
  ['$services', 'src/services'],
  ['$store', 'src/store'],
  ['$types', 'src/types'],
  ['$utils', 'src/utils'],
  ['$testUtils', 'src/test-utils'],
];

export type ResolveAliasKey =
  | 'components'
  | 'constants'
  | 'hooks'
  | 'pages'
  | 'services'
  | 'store'
  | 'types'
  | 'utils'
  | 'testUtils';

export const createResolveAlias = (root: string): Record<string, string> => {
  const aliases = RESOLVE_ALIAS_ENTRIES.map(([key, rel]) => [key, join(root, rel)]);

  return Object.fromEntries(aliases);
};

const chunkRules: Array<{ include: string[]; name: string }> = [
  {
    include: [
      'node_modules/react/',
      'node_modules/react-dom/',
      'node_modules/react-redux/',
      'node_modules/@reduxjs/toolkit/',
    ],
    name: 'react-vendor',
  },
];

const toNorm = (path: string) => path.split('\\').join('/');

export interface CreateBuildOptions {
  appName: string;
  isDev: boolean;
  cssCodeSplit?: boolean;
  rollupPlugins?: Plugin[];
}

const defaultRollupPlugins = [visualizer({ filename: 'stats.html', gzipSize: true, open: false })];

export const createBuildConfig = (options: CreateBuildOptions): UserConfig['build'] => {
  const { appName, isDev, cssCodeSplit = true, rollupPlugins = defaultRollupPlugins } = options;
  return {
    target: 'chrome89',
    minify: isDev ? false : 'esbuild',
    reportCompressedSize: false,
    ...(cssCodeSplit === false && { cssCodeSplit: false }),
    rollupOptions: {
      plugins: rollupPlugins,
      output: {
        entryFileNames: `assets/${appName}-[name]-[hash].js`,
        chunkFileNames: `assets/${appName}-[name]-[hash].js`,
        assetFileNames: `assets/${appName}-[name]-[hash][extname]`,
        manualChunks: (id) => {
          const norm = toNorm(id);
          for (const rule of chunkRules) {
            if (rule.include.some((p) => norm.includes(p))) return rule.name;
          }
        },
      },
    },
  };
};

const getEntryFor = (name: RemoteName): string => {
  const env = process.env as Record<string, string | undefined>;
  const envKey = `VITE_REMOTE_${name.toUpperCase()}_URL` as const;
  const port = defaultPorts[name];
  return env[envKey] ?? `http://localhost:${port}/remoteEntry.js`;
};

export const getRemoteEntries = (): Record<RemoteName, string> =>
  Object.fromEntries(REMOTES.map((name) => [name, getEntryFor(name)])) as Record<
    RemoteName,
    string
  >;

export interface CreateRemoteOptions {
  name: RemoteName;
  port: number;
  exposes: Record<string, string>;
  alias?: Record<string, string>;
  root: string;
}

export const createRemoteViteConfig = (options: CreateRemoteOptions): UserConfig => {
  const { name, port, exposes, alias, root } = options;
  const isDev = process.env.NODE_ENV !== 'production';
  const isTest = process.env.VITEST === 'true';
  const namePrefix = name.charAt(0).toUpperCase() + name.slice(1);
  const cssFilter = (chunk: { fileName?: string }) =>
    chunk.fileName === 'remoteEntry.js' || (chunk.fileName?.includes(`${namePrefix}-`) ?? false);
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies } as Record<string, string>;

  const plugins: UserConfig['plugins'] = [
    react(),
    ...(isTest
      ? []
      : [
          federation({
            name,
            filename: 'remoteEntry.js',
            exposes,
            shared: createFederationShared(deps),
            bundleAllCSS: true,
            dts: false,
          }),
          cssInjectedByJsPlugin({ jsAssetsFilterFunction: cssFilter }),
        ]),
  ];

  return {
    plugins,
    resolve: alias ? { alias } : undefined,
    build: createBuildConfig({
      appName: namePrefix,
      isDev,
      cssCodeSplit: false,
    }),
    optimizeDeps: { force: false },
    test: vitestSharedConfig,
    server: {
      port,
      strictPort: true,
      cors: true,
      fs: { allow: ['.', '../../packages/shared'] },
    },
    preview: {
      port,
      strictPort: true,
      cors: true,
    },
  };
};
