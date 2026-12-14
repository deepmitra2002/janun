import {defineConfig} from 'vitest/config';
import {fileURLToPath} from 'node:url';
export default defineConfig({resolve:{alias:{'cloudflare:workers':fileURLToPath(new URL('./tests/fixtures/cloudflare-workers.ts',import.meta.url)),'@':fileURLToPath(new URL('./src',import.meta.url))}},test:{environment:'jsdom',include:['tests/**/*.test.tsx']}});
