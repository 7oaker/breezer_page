/**
 * Renders the Wear OS watch for the store images and the homepage into
 * src/assets/store/wear-watch.png: a round graphite watch seen from the front, its screen left
 * transparent so the watch app's screen (WearWatch.astro) can lie underneath, the way Apple's
 * frame works for the Apple Watch (AppleWatchFrame.astro).
 *
 * The watch is ours, raytraced in a fragment shader in Chrome (no 3D library): a case turned
 * from a rounded cylinder, two buttons, a rubber band with a rounded profile that runs straight
 * out of the case and then curves away as it would round a wrist, holes in the lower half that
 * the background shows through. Lit like a product shot: a large soft light top left, a strip
 * light right, a cool fill, contact shadows and ambient occlusion.
 *
 *   node scripts/render-wear-watch.mjs
 *
 * Output: 1120 x 1760 px for 56 x 88 mm, 20 px per mm (rendered at twice that and scaled down).
 * The screen's hole, in output pixels: centre (536, 880), radius 388. WearWatch.astro places
 * the screen there; change one and change the other.
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const OUT = new URL('../src/assets/store/wear-watch.png', import.meta.url);
const W = 1120;
const H = 1760;
const SS = 2;

const shader = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
out vec4 outColor;

// Millimetres. The image spans x -28..28, y -44..44; the front plane of the case is z = 2.4.
const vec2 C = vec2(-1.2, 0.0);   // the case's centre
const float CR = 22.0;            // case radius (44 mm watch)
const float CZ = -1.3;            // case centre depth
const float CH = 3.7;             // case half height: front at 2.4
const float CRB = 1.7;            // rounding of the case edge
const float FRONT = 2.4;
const float SCREEN_R = 19.4;      // a large screen with thin edges
const float BLACK_R = 19.85;
const float CAM = 240.0;          // camera distance from the front plane: a long lens

// The lugs: two slim horns either side, flowing out of the case; the band runs between them
// and under them, a seam where its end piece meets the strap.
const float L_X = 14.9;           // centre of a horn
const float L_W = 1.6;            // half width of a horn
const float L_END = 25.6;         // how far out from the centre
// The band: broad, about three quarters of the case, as on current Wear OS watches.
const float B_HW = 16.0;          // half width at the lug
const float B_HT = 1.45;          // half thickness
const float B_RR = 1.25;          // rounding of its edges
const float B_Y0 = 14.0;          // starts under the case
const float B_Y1 = 34.0;          // straight until here
const float B_Z = -1.7;           // depth of its middle
const float B_R = 6.5;            // radius of the bend round the wrist
const float B_TH = 1.8;           // how far it bends (radians)
const float B_CORNER = 4.2;       // its corners round off as it turns away

const vec3 KEY = normalize(vec3(-0.55, 0.72, 0.62));

float roundedCyl(vec3 p, float r, float h, float rb) {
  vec2 d = vec2(length(p.xy) - (r - rb), abs(p.z) - (h - rb));
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rb;
}

float roundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

// p relative to the case centre, the band running towards +y.
float band(vec3 p, bool holes) {
  float x = p.x;
  vec2 q = p.yz;
  float off, s, over;
  if (q.x <= B_Y1) {
    off = q.y - B_Z;
    s = q.x - B_Y0;
    over = B_Y0 - q.x;
  } else {
    vec2 c = vec2(B_Y1, B_Z - B_R);
    vec2 v = q - c;
    float phi = atan(v.x, v.y);
    off = length(v) - B_R;
    s = (B_Y1 - B_Y0) + clamp(phi, 0.0, B_TH) * B_R;
    over = (phi - B_TH) * length(v);
  }
  // Slightly narrower towards the end, and the corners round off where it turns from the viewer.
  float hw = B_HW - 0.6 * clamp(s / 12.0, 0.0, 1.0);
  if (q.x > B_Y1) {
    float k = clamp((atan(q.x - B_Y1, q.y - (B_Z - B_R)) - 0.35) / (1.5708 - 0.35), 0.0, 1.0);
    hw -= B_CORNER * (1.0 - sqrt(1.0 - k * k));
  }
  vec2 d2 = vec2(abs(x) - (hw - B_RR), abs(off) - (B_HT - B_RR));
  float d = min(max(d2.x, d2.y), 0.0) + length(max(d2, 0.0)) - B_RR;
  d = max(d, over);
  // The seam where the band's end piece meets the strap, level with the horns' ends.
  float seam = max(abs(q.x - L_END) - 0.2, -(off - (B_HT - 0.35)));
  d = max(d, -seam);
  if (holes) {
    float sl = s - 14.5;
    float k = clamp(floor(sl / 2.5 + 0.5), 0.0, 4.0);
    float ds = sl - k * 2.5;
    float dh = length(vec2(max(abs(x) - 0.75, 0.0), ds)) - 0.62;
    // Pressed in, not through: on a wrist the holes show shadow, not the background.
    dh = max(dh, -(off - (B_HT - 1.0)));
    d = max(d, -dh);
  }
  return d;
}

// Material: 1 case, 2 lower button, 3 band, 4 upper button (Breezer blue, the watch's accent).
float map(vec3 p, out int mat) {
  vec3 q = p - vec3(C, 0.0);
  float dc = roundedCyl(q - vec3(0.0, 0.0, CZ), CR, CH, CRB);
  // The horns, lower than the bezel, flowing out of the case.
  vec3 ql = vec3(abs(q.x) - L_X, q.y, q.z - (CZ - 0.35));
  float dl = roundBox(ql, vec3(L_W, L_END, 1.85), 1.1);
  dc = smin(dc, dl, 3.6);
  float d = dc; mat = 1;

  for (int i = 0; i < 2; i++) {
    float a = i == 0 ? 0.43 : -0.43;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 t = vec2(-dir.y, dir.x);
    vec3 c = vec3(dir * (CR + 0.15), CZ - 0.2);
    float db = capsule(q, c - vec3(t * 1.7, 0.0), c + vec3(t * 1.7, 0.0), 1.05);
    if (db < d) { d = db; mat = i == 0 ? 4 : 2; }
  }

  float dt = band(q, false);
  if (dt < d) { d = dt; mat = 3; }
  float dbt = band(vec3(q.x, -q.y, q.z), true);
  if (dbt < d) { d = dbt; mat = 3; }
  return d;
}

float mapD(vec3 p) { int m; return map(p, m); }

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0015;
  return normalize(e.xyy * mapD(p + e.xyy) + e.yyx * mapD(p + e.yyx) + e.yxy * mapD(p + e.yxy) + e.xxx * mapD(p + e.xxx));
}

float ao(vec3 p, vec3 n) {
  float o = 0.0, sca = 1.0;
  for (int i = 0; i < 6; i++) {
    float h = 0.03 + 0.9 * float(i) / 5.0;
    o += (h - mapD(p + h * n)) * sca;
    sca *= 0.8;
  }
  return clamp(1.0 - 0.9 * o, 0.0, 1.0);
}

float shadow(vec3 ro, vec3 rd) {
  float res = 1.0, t = 0.05;
  for (int i = 0; i < 64; i++) {
    float h = mapD(ro + rd * t);
    res = min(res, 10.0 * h / t);
    t += clamp(h, 0.03, 1.5);
    if (res < 0.002 || t > 40.0) break;
  }
  return clamp(res, 0.0, 1.0);
}

float soft(float d, float cs, float w) { return smoothstep(cs - w, cs + 0.01, d); }

// A studio: dark, cool surroundings (Breezer blue in them, the image's background), a large soft
// light top left, a strip light right, a faint top light behind.
vec3 env(vec3 r, float rough) {
  float w = 0.04 + rough * 0.45;
  vec3 col = mix(vec3(0.01, 0.011, 0.013), vec3(0.08, 0.085, 0.095), smoothstep(-0.7, 0.8, r.y));
  col += vec3(1.0, 0.98, 0.95) * 3.2 * soft(dot(r, normalize(vec3(-0.55, 0.72, 0.55))), 0.9, w);
  col += vec3(0.85, 0.92, 1.0) * 1.3 * soft(dot(r, normalize(vec3(0.95, 0.05, 0.3))), 0.93, w);
  col += vec3(0.7, 0.8, 1.0) * 0.7 * soft(dot(r, normalize(vec3(0.0, 0.9, -0.4))), 0.9, w);
  col += vec3(0.25, 0.5, 0.95) * 0.12 * soft(dot(r, normalize(vec3(-0.2, -0.9, 0.3))), 0.6, w);
  // A large diffuser behind the camera, so a face turned to the viewer shows graphite, not black.
  col += vec3(0.95, 0.96, 1.0) * 0.32 * soft(dot(r, normalize(vec3(0.0, 0.25, 1.0))), 0.82, w + 0.12);
  return col;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes;
  vec3 P = vec3(mix(-28.0, 28.0, uv.x), mix(-44.0, 44.0, uv.y), FRONT);
  vec3 ro = vec3(0.0, 0.0, FRONT + CAM);
  vec3 rd = normalize(P - ro);

  float t = CAM - 6.0;
  int mat = 0;
  bool hit = false;
  for (int i = 0; i < 220; i++) {
    vec3 p = ro + rd * t;
    float d = map(p, mat);
    if (d < 0.0012) { hit = true; break; }
    t += d * 0.9;
    if (t > CAM + 40.0) break;
  }
  if (!hit) { outColor = vec4(0.0); return; }

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 v = -rd;
  vec3 r = reflect(rd, n);
  float occ = ao(p, n);
  float sh = shadow(p + n * 0.02, KEY);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 5.0);
  vec2 rel = p.xy - C;
  float rr = length(rel);
  vec3 col;
  float alpha = 1.0;

  if (mat == 1 && n.z > 0.985 && rr < BLACK_R) {
    if (rr < SCREEN_R) {
      // Glass over the screen: leave it open, only a faint sheen from the soft light top left.
      float g = smoothstep(-0.35, 0.75, dot(rel / SCREEN_R, normalize(vec2(-1.0, 1.15))));
      g *= smoothstep(1.0, 0.55, rr / SCREEN_R) * 0.5 + 0.5;
      outColor = vec4(1.0, 1.0, 1.0, 0.085 * g);
      return;
    }
    // The black border round the screen, under the same glass.
    col = vec3(0.004) + env(r, 0.03) * (0.04 + 0.96 * fres) * 0.6;
  } else if (mat == 4) {
    // Anodised Breezer blue, the one colour on the watch.
    vec3 base = vec3(0.02, 0.33, 0.78);
    vec3 F = base + (1.0 - base) * fres;
    col = env(r, 0.18) * F * 1.5 + base * 0.12;
    vec3 h = normalize(KEY + v);
    col += vec3(0.8, 0.9, 1.0) * pow(clamp(dot(n, h), 0.0, 1.0), 300.0) * 1.5 * sh;
    col *= mix(0.4, 1.0, occ);
  } else if (mat == 1 || mat == 2) {
    // Graphite aluminium, finely brushed; the polished chamfer round the glass catches more light.
    float chamfer = mat == 1 ? smoothstep(BLACK_R, BLACK_R + 0.25, rr) * (1.0 - smoothstep(BLACK_R + 0.35, BLACK_R + 0.7, rr)) : 0.0;
    float rough = mat == 2 ? 0.22 : mix(0.3, 0.08, chamfer);
    vec3 base = vec3(0.24, 0.245, 0.26);
    vec3 F = base + (1.0 - base) * fres;
    col = env(r, rough) * F;
    vec3 h = normalize(KEY + v);
    col += vec3(1.0, 0.97, 0.92) * pow(clamp(dot(n, h), 0.0, 1.0), mix(40.0, 400.0, 1.0 - rough)) * 1.2 * sh;
    col *= mix(0.35, 1.0, occ);
  } else {
    // Black rubber with a satin finish: almost no colour of its own, the light lies on its
    // rounded edges and on the bend as soft sheen.
    vec3 albedo = vec3(0.008, 0.0085, 0.0095);
    float diff = clamp(dot(n, KEY) * 0.5 + 0.5, 0.0, 1.0);
    diff = diff * diff;
    vec3 lit = albedo * (0.4 + 2.5 * diff * mix(0.3, 1.0, sh));
    lit += albedo * env(n, 0.9);
    lit += env(r, 0.32) * (0.045 + 0.45 * fres) * 0.55;
    col = lit * mix(0.3, 1.0, occ);
  }

  col = aces(col * 1.05);
  col = pow(col, vec3(1.0 / 2.2));
  outColor = vec4(col, alpha);
}
`;

const html = `<!doctype html><html><body style="margin:0;background:transparent">
<canvas id="c" width="${W * SS}" height="${H * SS}"></canvas>
<canvas id="o" width="${W}" height="${H}"></canvas>
<script>
window.render = async (src) => {
  const c = document.getElementById('c');
  const gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error('no webgl2');
  const vs = '#version 300 es\\nin vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';
  const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, src));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(prog, 'uRes'), c.width, c.height);
  gl.viewport(0, 0, c.width, c.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.SCISSOR_TEST);
  // In strips, so no single draw runs long enough for the GPU watchdog.
  const strip = 96;
  for (let y = 0; y < c.height; y += strip) {
    gl.scissor(0, y, c.width, strip);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
    await new Promise((r) => setTimeout(r, 0));
  }
  const o = document.getElementById('o');
  const ctx = o.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL('image/png');
};
</script></body></html>`;

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal'] });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(600000);
  await page.setContent(html);
  const started = Date.now();
  const url = await page.evaluate((src) => window.render(src), shader);
  await mkdir(new URL('.', OUT), { recursive: true });
  await writeFile(OUT, Buffer.from(url.split(',')[1], 'base64'));
  console.log(`wrote ${OUT.pathname} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
} finally {
  await browser.close();
}
