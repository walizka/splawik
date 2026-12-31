'use strict';
// Shadery (WebGL): światło pod wodą, zorza i mgła. Karta graficzna liczy mały obrazek, a gra nakłada go na scenę.
// Gdy WebGL nie działa albo efekty są zmniejszone, woda() i zorza() dają null, a blask.js rysuje po staremu.
const SHADERY = (() => {
  let gl, cv, prog = {}, zepsute = false;
  const WSP = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n uniform vec2 roz; uniform float t, kam, sila; uniform vec3 k1, k2, k3;
float los(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float szum(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(los(i), los(i + vec2(1, 0)), f.x), mix(los(i + vec2(0, 1)), los(i + vec2(1, 1)), f.x), f.y); }
float chmura(vec2 p) { return szum(p) * .55 + szum(p * 2.1 + 7.) * .3 + szum(p * 4.3 + 3.) * .15; }`;
  const KOD = {
    // Siatka światła: dwie wygięte warstwy fal, które się przecinają; niżej jest rzadsza i słabsza. Do tego snopy światła.
    woda: WSP + `
float siatka(vec2 p, float c) { float s = 0.; vec2 q = p; for (int i = 0; i < 3; i++) { float w = float(i) * 1.7; q += vec2(sin(q.y * 1.3 + c + w), cos(q.x * 1.1 - c * .8 + w)) * .6; s += pow(1. - min(1., abs(sin(q.x + w) + cos(q.y - w)) * .62), 5.); q = q * 1.25 + 2.; } return min(1.3, s * .7); }
void main() { vec2 p = gl_FragCoord.xy / 30.; float x = p.x + kam, d = roz.y / 30. - p.y, y = d * 30. / roz.y;
  vec2 f = vec2(x * 3.4, d * 5.2); f += (vec2(szum(f * .45 + t * .12), szum(f * .45 - t * .1 + 9.)) - .5) * 2.2;
  float s = siatka(f, t * .6) * (1. - y * .78) * smoothstep(0., .1, y);
  float r = szum(vec2((x - d * .45) * 1.1 + t * .05, t * .12)) * .6 + szum(vec2((x - d * .45) * 2.7 - t * .07, 4. + t * .1)) * .4; r = smoothstep(.5, .85, r) * pow(1. - y, 1.4);
  vec3 k = k1 * s * .34 + k2 * r * .42 + k3 * chmura(vec2(x * .7, d * .9 - t * .05)) * .07 * (1. - y); gl_FragColor = vec4(k * sila, 1.); }`,
    // Nurkowanie: miejsce liczone w świecie (gora i sk), więc światło stoi w wodzie, a nie na ekranie
    ton: WSP + `
uniform float gora, sk;
float siatka(vec2 p, float c) { float s = 0.; vec2 q = p; for (int i = 0; i < 3; i++) { float w = float(i) * 1.7; q += vec2(sin(q.y * 1.3 + c + w), cos(q.x * 1.1 - c * .8 + w)) * .6; s += pow(1. - min(1., abs(sin(q.x + w) + cos(q.y - w)) * .62), 5.); q = q * 1.25 + 2.; } return min(1.3, s * .7); }
void main() { vec2 w = vec2(gl_FragCoord.x * sk + kam, (roz.y - gl_FragCoord.y) * sk + gora); float y = max(w.y, 0.), gas = exp(-y / 620.), nad = smoothstep(0., 26., w.y);
  vec2 f = w / vec2(44., 32.); f += (vec2(szum(f * .5 + t * .1), szum(f * .5 - t * .09 + 9.)) - .5) * 2.;
  float s = siatka(f, t * .55) * gas; float a = (w.x + y * .42) / 150.;
  float r = szum(vec2(a + t * .05, t * .1)) * .6 + szum(vec2(a * 2.6 - t * .08, 4. + t * .12)) * .4; r = smoothstep(.48, .84, r) * exp(-y / 760.);
  float m = chmura(vec2(w.x / 330. + t * .03, w.y / 260. - t * .02));
  gl_FragColor = vec4((k1 * s * .13 + k2 * r * .3 + k3 * m * .07 * (.35 + gas)) * nad * (.62 + .38 * smoothstep(60., 520., w.y)) * sila, 1.); }`,
    // Mgła: dwie warstwy kłębów płyną z różną szybkością i zawijają się; najgęstsza jest tuż nad taflą (dol obrazka), a górą się strzępi
    mgla: WSP + `
void main() { vec2 p = gl_FragCoord.xy / roz; float x = p.x * roz.x / roz.y * 2.2, y = p.y;
  vec2 a = vec2(x + kam + t * .06, y * 2.6 - t * .015); a += (vec2(chmura(a * .7 + t * .03), chmura(a * .7 + 5. - t * .025)) - .5) * 1.5;
  vec2 b = vec2(x * 1.7 + kam * 1.8 - t * .04, y * 4.2 + 3.); b += (vec2(chmura(b * .6 - t * .04 + 11.), chmura(b * .6 + 2.)) - .5) * 1.2;
  float g = smoothstep(.3, .78, chmura(a)) * .62 + smoothstep(.36, .8, chmura(b)) * .5; g *= smoothstep(1., .25, y + (chmura(vec2(x * .8 + kam, t * .05)) - .5) * .5) * smoothstep(0., .1, y);
  gl_FragColor = vec4(mix(k1, k2, clamp(g * .8 + y * .3, 0., 1.)) * g * sila, 1.); }`,
    // Zorza: zasłony światła z pionowymi włóknami. Brzegi gasną, więc nigdzie nie widać krawędzi.
    zorza: WSP + `
void main() { vec2 p = gl_FragCoord.xy / roz; float x = p.x * roz.x / roz.y * 1.6 + kam, y = p.y; vec3 s = vec3(0.);
  for (int i = 0; i < 3; i++) { float n = float(i), b = .3 + n * .15 + (chmura(vec2(x * .9 + n * 5., t * .07 + n)) - .5) * .5, d = y - b;
    float z = smoothstep(0., .035, d) * exp(-max(d, 0.) * (7.5 - n)), w = .45 + .55 * szum(vec2(x * 13. + n * 9. + sin(t * .3 + x) * .6, t * .5 + n)); w *= .5 + .5 * szum(vec2(x * 2.2 - t * .16, n * 3.));
    vec3 k = i == 0 ? k1 : i == 1 ? k2 : k3; s += mix(k, k3, clamp(d * 1.7, 0., 1.)) * z * w * 1.5; }
  s = (1. - exp(-s * 1.1)) * .62; s *= smoothstep(0., .16, p.x) * smoothstep(1., .84, p.x) * smoothstep(1., .86, y); gl_FragColor = vec4(s * sila, 1.); }`,
  };
  const zbuduj = n => {
    const P = gl.createProgram(); for (const [typ, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, KOD[n]]]) { const s = gl.createShader(typ); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(n + ': ' + gl.getShaderInfoLog(s)); gl.attachShader(P, s); }
    gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); const u = {}; for (const q of ['roz', 't', 'kam', 'sila', 'k1', 'k2', 'k3', 'gora', 'sk']) u[q] = gl.getUniformLocation(P, q); return { P, u };
  };
  const start = () => {
    if (gl || zepsute) return !zepsute;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true }); if (!gl) throw Error('brak WebGL');
      cv.addEventListener('webglcontextlost', () => { zepsute = true; }); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); for (const n in KOD) prog[n] = zbuduj(n);
    } catch (e) { zepsute = true; console.info('Shadery wyłączone: ' + e.message); }
    return !zepsute;
  };
  const rgb = k => [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16) / 255);
  let wl = true; try { wl = localStorage.getItem('splawik-shadery') !== '0'; } catch { /* bez pamięci przeglądarki */ }
  function licz(n, w, h, t, kam, sila, K, gora = 0, sk = 1) {
    if (!wl || !start()) return null; w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const { P, u } = prog[n]; gl.viewport(0, 0, w, h); gl.useProgram(P); gl.uniform2f(u.roz, w, h); gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.kam, kam); gl.uniform1f(u.sila, sila); if (u.gora) { gl.uniform1f(u.gora, gora); gl.uniform1f(u.sk, sk); } K.forEach((k, i) => gl.uniform3fv(u['k' + (i + 1)], rgb(k))); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  }
  return { woda: (w, h, t, kam, sila, K) => licz('woda', w, h, t, kam, sila, K), zorza: (w, h, t, kam, sila, K) => licz('zorza', w, h, t, kam, sila, K), mgla: (w, h, t, kam, sila, K) => licz('mgla', w, h, t, kam, sila, K), ton: (w, h, t, kam, sila, K, gora, sk) => licz('ton', w, h, t, kam, sila, K, gora, sk), get dziala() { return wl && start(); }, get wl() { return wl; }, wlacz(v) { wl = v; try { localStorage.setItem('splawik-shadery', v ? '1' : '0'); } catch { /* jak wyżej */ } } };
})();
