import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      STORAGE_PATH: './storage-test'
    },
  },
});
