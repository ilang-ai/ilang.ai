// ilang.ai v5: the gold dust. A drifting glow rendered with an ordered (Bayer) dither: a warped noise field is cut
// into four flat colours, and the steps between them break into fine pixel patterns. The glow swells under the
// pointer. Every canvas[data-shader] on the page gets one; data-colors names four colours from the ground to the
// brightest glow (CSS custom properties or raw colours), data-sweep="0" fills the whole area.
// From Lexington's Spaziobianco (Shader.astro), as a plain script so the Astro pages and the Hugo blog share it.
(function () {
  'use strict';
  var vertex = [
    'attribute vec2 position;',
    'void main() { gl_Position = vec4(position, 0.0, 1.0); }'
  ].join('\n');

  var fragment = [
    'precision highp float;',
    'uniform vec2 uResolution;',
    'uniform float uTime;',
    'uniform vec3 uColors[4];',
    'uniform vec2 uPointer;',
    'uniform float uSweep;',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),',
    '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float value = 0.0;',
    '  float amplitude = 0.5;',
    '  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);',
    '  for (int i = 0; i < 4; i++) {',
    '    value += amplitude * noise(p);',
    '    p = turn * p * 2.03;',
    '    amplitude *= 0.5;',
    '  }',
    '  return value;',
    '}',
    'float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }',
    'float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }',
    'float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }',
    'vec3 pick(float i) {',
    '  if (i < 0.5) return uColors[0];',
    '  if (i < 1.5) return uColors[1];',
    '  if (i < 2.5) return uColors[2];',
    '  return uColors[3];',
    '}',
    'void main() {',
    '  float unit = min(uResolution.x, uResolution.y);',
    '  float t = uTime * 0.08;',
    '  vec2 cell = floor(gl_FragCoord.xy);',
    '  vec2 center = cell + 0.5;',
    '  vec2 uv = center / uResolution;',
    '  float threshold = bayer8(cell);',
    '  vec2 p = center / unit * 1.3;',
    '  vec2 warp = vec2(fbm(p + t), fbm(p + vec2(4.1, 1.7) - t));',
    '  float value = fbm(p + 1.6 * warp + vec2(t * 0.5, 0.0));',
    '  value = smoothstep(0.2, 0.85, value) * 0.8 + uv.x * 0.25 - uv.y * 0.15;',
    '  vec2 away = (center - uPointer) / unit;',
    '  value += 0.45 * exp(-dot(away, away) * 7.0);',
    '  float level = clamp(floor(value * 3.0 + threshold), 0.0, 3.0);',
    '  vec3 color = pick(level);',
    '  float curve = 0.06 + 0.64 * pow(max(uv.x, 0.0), 1.25);',
    '  float fade = clamp((curve - uv.y) / 0.12 + 0.5, 0.0, 1.0);',
    '  float alpha = mix(1.0, step(threshold, fade), uSweep);',
    '  gl_FragColor = vec4(color * alpha, alpha);',
    '}'
  ].join('\n');

  function rgb(color) {
    var value = color.indexOf('--') === 0 ? getComputedStyle(document.documentElement).getPropertyValue(color).trim() : color;
    var probe = document.createElement('canvas').getContext('2d');
    if (!probe || !value) return [0, 0, 0];
    probe.fillStyle = value;
    probe.fillRect(0, 0, 1, 1);
    var d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // One canvas pixel per dither cell, two CSS pixels wide, scaled up without smoothing.
  var cellSize = 2;
  var frameTime = 1000 / 30;

  function start(canvas) {
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    canvas.style.imageRendering = 'pixelated';

    var program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    var resolution = gl.getUniformLocation(program, 'uResolution');
    var time = gl.getUniformLocation(program, 'uTime');
    var pointer = gl.getUniformLocation(program, 'uPointer');
    var colors = (canvas.getAttribute('data-colors') || '').split(',');
    var flat = [];
    colors.forEach(function (c) { flat.push.apply(flat, rgb(c)); });
    gl.uniform3fv(gl.getUniformLocation(program, 'uColors'), flat);
    gl.uniform1f(gl.getUniformLocation(program, 'uSweep'), canvas.getAttribute('data-sweep') === '0' ? 0 : 1);

    var target = { x: -9999, y: -9999 };
    var current = { x: -9999, y: -9999 };
    window.addEventListener('pointermove', function (event) {
      var box = canvas.getBoundingClientRect();
      // A hidden canvas has no size; skip it so the pointer never becomes NaN.
      if (!box.width || !box.height) return;
      var scale = canvas.width / box.width;
      target.x = (event.clientX - box.left) * scale;
      target.y = (box.bottom - event.clientY) * scale;
      if (current.x < -999) { current.x = target.x; current.y = target.y; }
    });

    var draw = function (now) {
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;
      gl.uniform2f(pointer, current.x, current.y);
      gl.uniform1f(time, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    var resize = function () {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth / cellSize));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight / cellSize));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      if (still) draw(0);
    };
    new ResizeObserver(resize).observe(canvas);
    if (still) return;

    var frame = 0;
    var last = 0;
    var loop = function (now) {
      frame = requestAnimationFrame(loop);
      if (now - last < frameTime) return;
      last = now;
      draw(now);
    };
    new IntersectionObserver(function (entries) {
      cancelAnimationFrame(frame);
      if (entries[0].isIntersecting) frame = requestAnimationFrame(loop);
    }).observe(canvas);
  }

  var idle = function (callback) {
    return 'requestIdleCallback' in window ? requestIdleCallback(callback, { timeout: 1500 }) : setTimeout(callback, 200);
  };

  var nearby = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      nearby.unobserve(entry.target);
      idle(function () { start(entry.target); });
    });
  }, { rootMargin: '200px' });

  function boot() {
    if (!window.WebGLRenderingContext || !window.ResizeObserver || !window.IntersectionObserver) return;
    document.querySelectorAll('[data-shader]').forEach(function (canvas) { nearby.observe(canvas); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
