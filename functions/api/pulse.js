// The live count as JSON (functions/_pulsedata.js). Agents and scripts get the JSON; a browser asking for HTML is sent to the
// board at /pulse/ (add ?format=json to see the JSON in a browser). Nothing here identifies anyone. Cached in ten-minute buckets.
import { json } from '../_lib.js';
import { pulseData, bucket } from '../_pulsedata.js';

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const url = new URL(request.url);
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (url.searchParams.get('format') !== 'json' && accept.includes('text/html') && (accept.indexOf('text/html') < accept.indexOf('application/json') || !accept.includes('application/json'))) {
    return new Response(null, { status: 302, headers: { Location: url.origin + '/pulse/', 'Cache-Control': 'no-store', Vary: 'Accept' } });
  }
  const { b, left } = bucket();
  const key = new Request(url.origin + '/api/pulse?b=' + b, { method: 'GET' });
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await pulseData(env);
  if (body.calls == null) return json(body, 200, { 'Cache-Control': 'no-store', Vary: 'Accept' });
  const res = json(body, 200, { 'Cache-Control': 'public, max-age=' + left, Vary: 'Accept' });
  if (typeof waitUntil === 'function') waitUntil(cache.put(key, res.clone()));
  return res;
}
