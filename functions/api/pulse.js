// The live count as JSON (functions/_pulsedata.js). The home page reads it; anyone may. Nothing here identifies anyone:
// the rows hold no address and no text. Cached in ten-minute buckets, so an entry ends with its bucket.
import { json } from '../_lib.js';
import { pulseData, bucket } from '../_pulsedata.js';

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const { b, left } = bucket();
  const key = new Request(new URL(request.url).origin + '/api/pulse?b=' + b, { method: 'GET' });
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await pulseData(env);
  if (body.calls == null) return json(body, 200, { 'Cache-Control': 'no-store' });
  const res = json(body, 200, { 'Cache-Control': 'public, max-age=' + left });
  if (typeof waitUntil === 'function') waitUntil(cache.put(key, res.clone()));
  return res;
}
