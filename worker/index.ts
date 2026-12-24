// Cloudflare Worker entry: the OpenNext app handles everything except the live-voice WebSocket at /live.
// wrangler.jsonc "main" points here; `opennextjs-cloudflare build` generates ../.open-next/worker.js first.
// @ts-nocheck
import openNext from "../.open-next/worker.js";
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "../.open-next/worker.js";
import { handleLive } from "./relay";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/live" && (request.headers.get("upgrade") || "").toLowerCase() === "websocket") {
      return handleLive(request, env, ctx);
    }
    return openNext.fetch(request, env, ctx);
  },
};
