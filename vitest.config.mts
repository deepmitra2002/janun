import {defineConfig} from 'vitest/config';
import {fileURLToPath} from 'node:url';
export default defineConfig({resolve:{alias:{'@/server/render/env':fileURLToPath(new URL('./tests/fixtures/cloudflare-workers.ts',import.meta.url)),'@':fileURLToPath(new URL('./src',import.meta.url))}},test:{environment:'jsdom',include:['tests/**/*.test.tsx']}});
