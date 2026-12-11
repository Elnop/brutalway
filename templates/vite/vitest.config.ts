import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    resolve: {
      alias: [
        {
          find: /^@test-support\//u,
          replacement: fileURLToPath(new URL('./test/support/', import.meta.url)),
        },
      ],
    },
    test: {
      passWithNoTests: true,
      setupFiles: ['vitest.setup.ts'],
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            mockReset: true,
            environment: 'node',
            include: ['test/{unit,integration}/**/*.test.ts'],
          },
        },
        {
          extends: true,
          test: {
            name: 'component',
            mockReset: true,
            include: ['test/{unit,integration}/**/*.test.tsx'],
            browser: {
              enabled: true,
              provider: playwright(),
              headless: true,
              instances: [{ browser: 'chromium' }],
            },
          },
        },
      ],
    },
  }),
);
