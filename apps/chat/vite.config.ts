import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { createRemoteViteConfig, createResolveAlias, defaultPorts } from '@repo/mf-config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(
  createRemoteViteConfig({
    name: 'chat',
    port: defaultPorts.chat,
    exposes: { './Chat': './src/index.ts' },
    alias: createResolveAlias(root),
    root,
  })
);
