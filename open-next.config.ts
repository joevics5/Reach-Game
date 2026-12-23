import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Reach has no ISR or cached pages (one static shell plus uncached API routes), so the default config needs no KV or R2 cache.
export default defineCloudflareConfig();
