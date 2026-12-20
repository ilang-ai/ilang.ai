// The live count as a badge (SVG) for README files and cards: "iLang in use" and the day, calls, agents and clients
// of the last 30 days. Same numbers as /api/pulse, same ten-minute buckets. Plain shapes and system fonts; nothing loaded.
import { pulseData, bucket } from '../_pulsedata.js';

const fmt = (v) => Number(v).toLocaleString('en-US');
const width = (t) => Math.round(t.length * 6.4 + 18);
function svg(d) {
  const left = 'iLang in use';
  const right = d.calls == null ? 'counting from ' + d.counting_since
    : fmt(d.total) + ' calls to iLang\u2019s servers since ' + d.total_from + ' \u00b7 ' + fmt(d.agents_today) + ' agents today \u00b7 ' + fmt(d.clients_today) + ' kinds of client \u00b7 day ' + d.day;
  const lw = width(left) + 12, rw = width(right), H = 22, W = lw + rw, label = left + ': ' + right;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" role="img" aria-label="' + label + '">' +
    '<title>' + label + '</title>' +
    '<clipPath id="r"><rect width="' + W + '" height="' + H + '" rx="4"/></clipPath>' +
    '<g clip-path="url(#r)"><rect width="' + lw + '" height="' + H + '" fill="#1f1a14"/><rect x="' + lw + '" width="' + rw + '" height="' + H + '" fill="#f3efe6"/></g>' +
    '<circle cx="12" cy="11" r="3.2" fill="#c9962b"/>' +
    '<g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11" text-rendering="geometricPrecision">' +
    '<text x="' + (lw / 2 + 7) + '" y="15" fill="#f8f6f1" font-weight="600" text-anchor="middle">' + left + '</text>' +
    '<text x="' + (lw + rw / 2) + '" y="15" fill="#1f1a14" text-anchor="middle">' + right + '</text></g></svg>';
}
export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const { b, left } = bucket();
  const key = new Request(new URL(request.url).origin + '/api/pulse-badge?b=' + b, { method: 'GET' });
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const d = await pulseData(env);
  const res = new Response(svg(d), { status: 200, headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Access-Control-Allow-Origin': '*',
    'Cache-Control': d.calls == null ? 'no-store' : 'public, max-age=' + left } });
  if (d.calls != null && typeof waitUntil === 'function') waitUntil(cache.put(key, res.clone()));
  return res;
}
