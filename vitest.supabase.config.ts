import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/supabase/rls_integration.test.ts'],
    testTimeout: 30000,
  },
});
