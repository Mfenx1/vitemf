import { federation } from '@module-federation/vite';
import {
  createBuildConfig,
  createFederationShared,
  createResolveAlias,
  defaultPorts,
  getRemoteEntries,
  REMOTES,
  vitestSharedConfig,
} from '@repo/mf-config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));
const isTest = process.env.VITEST === 'true';
const isDev = process.env.NODE_ENV !== 'production';

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

const remoteEntries = getRemoteEntries();
const remotes = Object.fromEntries(
  Object.entries(remoteEntries).map(([name, entry]) => [
    name,
    {
      type: 'module',
      name,
      entry,
      entryGlobalName: name,
      shareScope: 'default',
    },
  ])
);

const testAliases = Object.fromEntries(
  REMOTES.map((name) => {
    const exposeName = name.charAt(0).toUpperCase() + name.slice(1);

    return [`${name}/${exposeName}`, join(root, 'src/test-utils/index.ts')];
  })
);

export default defineConfig(() => ({
  plugins: [
    react(),
    !isTest &&
      federation({
        name: 'host',
        remotes,
        exposes: {},
        filename: 'remoteEntry.js',
        shared: createFederationShared(dependencies),
      }),
  ],

  server: {
    port: defaultPorts.host,
    strictPort: true,
    fs: {
      allow: [root, join(root, '../../packages/shared')],
    },
  },

  preview: {
    port: 4173,
  },

  build: createBuildConfig({
    appName: 'Host',
    isDev,
  }),

  resolve: {
    alias: {
      ...createResolveAlias(root),
      ...(isTest ? testAliases : {}),
    },
  },

  test: {
    ...vitestSharedConfig,
    include: [
      ...(Array.isArray(vitestSharedConfig.include) ? vitestSharedConfig.include : []),
      join(root, '../../packages/shared/src/**/_tests_/**/*.test.{ts,tsx}'),
    ],
  },
}));
