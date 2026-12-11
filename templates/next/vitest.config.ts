import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';

const appConfig = defineConfig({
  plugins: [react()],
  resolve: {
    alias: [{ find: /^@\//u, replacement: fileURLToPath(new URL('./src/', import.meta.url)) }],
  },
});

export default mergeConfig(
  appConfig,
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
