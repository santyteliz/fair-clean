// Modelos 3D de los envases FairClean, hechos por código (sin archivos externos).
import * as T from 'three';

const TAU = Math.PI * 2, seg = matchMedia('(max-width:800px)').matches ? 56 : 96;
const v2 = (x, y) => new T.Vector2(x, y);
let gota, ANCHO = 2048;
export const cargarGota = () => new Promise(ok => { const i = new Image(); i.onload = () => { gota = i; ok(); }; i.onerror = ok; i.src = 'img/gota.png'; });
export const calidad = n => { ANCHO = n; };

/* ---------- Entorno de estudio: paneles de luz para los reflejos ---------- */
export function estudio(renderer) {
  const s = new T.Scene(); s.background = new T.Color(.36, .36, .37);
  const panel = (w, h, x, y, z, k, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(3.2, 12, -8, 1, 4, 9); panel(1.1, 12, 8, 1, 3, 11); panel(9, 5, 0, 9, 2, 5); panel(12, 4, 0, -8, 2, 1.2, 0xffe6b8); panel(5, 8, 5, 0, -8, 3);
  const negro = (x, z) => { const m = new T.Mesh(new T.PlaneGeometry(2.4, 14), new T.MeshBasicMaterial({ color: 0x222222, side: 2 })); m.position.set(x, 0, z); m.lookAt(0, 0, 0); s.add(m); }; negro(-5, 7.4); negro(6.6, 5.6);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}

/* ---------- Materiales ---------- */
const plastico = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: .5, clearcoatRoughness: .25, ...o });
// Plástico transparente: casi invisible de frente, con brillo en los bordes
function cristal(color = 0xffffff, base = .06, borde = .62) {
  const m = new T.MeshPhysicalMaterial({ color, roughness: .06, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: .04 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);float lum=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33));diffuseColor.a=clamp(mix(${base.toFixed(3)},${borde.toFixed(3)},fr)+lum*.55,0.,.95);\n#include <opaque_fragment>`); };
  return m;
}
// Líquido con luz propia para simular que la luz lo atraviesa. nivel = altura hasta donde llega
function liquido(color, hondo) {
  const m = new T.MeshPhysicalMaterial({ color, roughness: .16, clearcoat: .6, envMapIntensity: .55, side: T.DoubleSide });
  m.userData.nivel = { value: 99 };
  m.onBeforeCompile = s => {
    s.uniforms.uN = m.userData.nivel; s.uniforms.uH = { value: new T.Color(hondo) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;uniform float uN;uniform vec3 uH;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vP.y>uN)discard;')
      .replace('#include <emissivemap_fragment>', `float nv=abs(dot(normalize(vViewPosition),normal));float bor=pow(1.-nv,1.6);totalEmissiveRadiance+=diffuseColor.rgb*(.10+.34*smoothstep(.3,1.,nv));diffuseColor.rgb=mix(diffuseColor.rgb,uH,.25+bor*.7);totalEmissiveRadiance*=mix(vec3(1.),uH*1.3,bor);`);
  };
  return m;
}

/* ---------- Etiquetas dibujadas en canvas ---------- */
const espaciado = (c, t, x, y, e) => { c.letterSpacing = e + 'px'; c.fillText(t, x + e / 2, y); c.letterSpacing = '0px'; };
function ondas(c, w, h, lado) {
  c.save(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = w * .0052;
  for (let i = -4; i < 30; i++) { c.beginPath(); for (let y = -20; y <= h + 20; y += 14) { const k = y / h, x = lado + i * w * .0165 + Math.sin(k * 5 + i * .11) * w * .03 + Math.sin(k * 11 + 1 + i * .2) * w * .012; y < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.globalAlpha = Math.max(0, 1 - i / 28); c.stroke(); } c.restore();
}
function icono(c, x, y, r, tipo, color) {
  c.save(); c.translate(x, y); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = r * .055; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.arc(0, 0, r * .87, 0, TAU); c.stroke(); c.scale(r, r); c.lineWidth = .07;
  const hoja = (a, l) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.24, -l * .55, 0, -l); c.quadraticCurveTo(.24, -l * .55, 0, 0); c.moveTo(0, -.05); c.lineTo(0, -l * .7); c.stroke(); c.restore(); };
  if (tipo === 0) { c.translate(0, .08); hoja(-.5, .55); hoja(.6, .5); c.beginPath(); c.moveTo(-.55, .22); c.quadraticCurveTo(-.2, .02, .08, .2); c.lineTo(.3, .2); c.moveTo(.08, .22); c.quadraticCurveTo(.4, .2, .58, .02); c.quadraticCurveTo(.4, .45, .05, .46); c.lineTo(-.55, .44); c.stroke(); }
  if (tipo === 1) for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.arc(0, 0, .48, -2.35, -.75); c.stroke(); c.translate(.35, -.33); c.rotate(.9); hoja(.4, .34); c.restore(); }
  if (tipo === 2) { c.beginPath(); c.moveTo(-.13, -.55); c.lineTo(-.13, -.15); c.lineTo(-.4, .42); c.quadraticCurveTo(-.42, .52, -.3, .52); c.lineTo(.3, .52); c.quadraticCurveTo(.42, .52, .4, .42); c.lineTo(.13, -.15); c.lineTo(.13, -.55); c.moveTo(-.2, -.55); c.lineTo(.2, -.55); c.stroke(); c.translate(-.05, .42); hoja(.55, .42); }
  c.restore();
}
function textura(cv) { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
function etiqueta(p, alto, r) { // media vuelta de frente
  const w = ANCHO, h = Math.round(w * alto / (Math.PI * r)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = p.etiqueta; c.fillRect(0, 0, w, h);
  if (p.franja) { c.fillStyle = p.franja; c.beginPath(); c.moveTo(0, h * .72); c.bezierCurveTo(w * .3, h * .66, w * .6, h * .84, w, h * .7); c.lineTo(w, h); c.lineTo(0, h); c.fill(); }
  ondas(c, w, h, w * .1); ondas(c, w, h, w * .74);
  const u = Math.min(w * .5, h * .62), x = w / 2; let y = h / 2 - u * .72;
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
  if (gota) { const gw = u * .3, gh = gw * gota.height / gota.width, o = document.createElement('canvas'); o.width = gw; o.height = gh; const k = o.getContext('2d'); k.drawImage(gota, 0, 0, gw, gh); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, gw, gh); c.drawImage(o, x - gw / 2, y); y += gh; }
  c.font = `600 ${u * .155}px Quicksand`; y += u * .17; espaciado(c, 'FairClean', x, y, -u * .003);
  const lin = p.rotulo; let f = u * .098; c.font = `700 ${f}px Quicksand`; while (Math.max(...lin.map(l => c.measureText(l).width)) > w * .47) { f *= .96; c.font = `700 ${f}px Quicksand`; }
  y += u * .1; for (const l of lin) { y += f * 1.12; espaciado(c, l, x, y, f * .035); }
  c.font = `${u * .1}px Firma`; y += u * .135; c.fillText(p.aroma, x, y);
  const ic = p.iconos || [0, 1, 2], R = u * .098, sep = u * .285, tx = [['ELECCIÓN', 'CONSCIENTE'], ['BIODEGRADABLE'], ['INGREDIENTES', 'NATURALES']]; y += u * .19;
  ic.forEach((k, i) => { const ix = x + (i - (ic.length - 1) / 2) * sep; icono(c, ix, y, R, k, p.etiqueta); c.fillStyle = '#fff'; c.font = `700 ${u * .027}px Quicksand`; tx[k].forEach((l, j) => c.fillText(l, ix, y + R + u * .042 + j * u * .031)); });
  c.font = `700 ${u * .04}px Quicksand`; c.fillText(p.cont, w * .73, h * .955);
  if (p.bio) { const sw = u * .17, sx = w * .7, sh = u * .25; c.fillStyle = '#F7F5E6'; c.beginPath(); c.roundRect(sx, -10, sw, sh + 10, [0, 0, 14, 14]); c.fill(); c.strokeStyle = c.fillStyle = '#8C9A3A'; c.lineWidth = u * .006; for (const q of [.055, .04, .025]) { c.beginPath(); c.arc(sx + sw / 2, sh * .38, u * q, 0, TAU); c.stroke(); } c.font = `700 ${u * .022}px Quicksand`; c.fillText('ECONOMÍA', sx + sw / 2, sh * .8); c.fillText('CIRCULAR', sx + sw / 2, sh * .91); }
  return textura(cv);
}
function dorso(p, alto, r) {
  const w = ANCHO / 2, h = Math.round(w * alto / (Math.PI * r)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = p.etiqueta; c.fillRect(0, 0, w, h); if (p.franja) { c.fillStyle = p.franja; c.fillRect(0, h * .71, w, h); } ondas(c, w, h, w * .5);
  c.fillStyle = '#fff'; let y = h * .16; const L = w * .24, M = w * .52, parr = (t, f, peso, sal) => { c.font = `${peso} ${f}px Quicksand`; let l = ''; for (const q of t.split(' ')) { if (c.measureText(l + q).width > M) { c.fillText(l, L, y); y += f * 1.3; l = ''; } l += q + ' '; } c.fillText(l, L, y); y += f * sal; };
  const f = Math.min(w * .034, h * .04); parr('Ingredientes', f * 1.25, 700, 1.4); parr(p.ingredientes.join(', ') + '.', f, 500, 2.4); parr('Modo de uso', f * 1.25, 700, 1.4); parr(p.modo.join(' '), f, 500, 2.4); parr('Hecho en Mar del Plata, Argentina.', f, 700, 1); return textura(cv);
}
function poner(g, p, r, y0, y1) { // etiqueta completa
  const e = new T.Group(), alto = y1 - y0, mat = m => new T.MeshPhysicalMaterial({ map: m, roughness: .48, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .75, side: T.DoubleSide });
  const f = new T.Mesh(new T.CylinderGeometry(r, r, alto, seg, 1, true, -Math.PI / 2, Math.PI), mat(etiqueta(p, alto, r))); const d = new T.Mesh(new T.CylinderGeometry(r, r, alto, seg, 1, true, Math.PI / 2, Math.PI), mat(dorso(p, alto, r)));
  e.add(f, d); e.position.y = (y0 + y1) / 2; g.add(e); return e;
}

/* ---------- Geometrías ---------- */
const suave = (pts, n = 90) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'catmullrom', .08).getPoints(n).map(p => v2(Math.max(0, p.x), p.y));
const torno = pts => new T.LatheGeometry(pts, seg);
function acanalado(r, h, n = 60, prof = .022) { const s = new T.Shape(), N = n * 4; for (let i = 0; i <= N; i++) { const a = i / N * TAU, q = r - (Math.floor(i / 2) % 2 ? prof : 0); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; }
const malla = (g, m, y = 0) => { const o = new T.Mesh(g, m); o.position.y = y; return o; };
function llenar(g, perfil, color, hondo, tope) {
  const m = liquido(color, hondo), dentro = perfil.map(p => v2(Math.max(0, p.x - .035), Math.max(.05, p.y + (p.y < .2 ? .035 : 0)))); const l = new T.Mesh(torno(dentro), m);
  const sup = new T.Mesh(new T.CircleGeometry(1, seg), new T.MeshPhysicalMaterial({ color, roughness: .1, emissive: color, emissiveIntensity: .35 })); sup.rotation.x = -Math.PI / 2;
  const radio = y => { for (let i = 1; i < dentro.length; i++) if (dentro[i].y >= y && dentro[i - 1].y < y) { const k = (y - dentro[i - 1].y) / (dentro[i].y - dentro[i - 1].y); return dentro[i - 1].x + (dentro[i].x - dentro[i - 1].x) * k; } return .01; };
  const nivel = k => { const y = .08 + (tope - .08) * k; m.userData.nivel.value = y; sup.position.y = y; sup.scale.setScalar(radio(y)); l.visible = sup.visible = k > .005; };
  nivel(1); const gr = new T.Group(); gr.add(l, sup); g.add(gr); return { grupo: gr, nivel };
}
function gatillo() {
  const g = new T.Group(), n = plastico(0x141414, { roughness: .3, envMapIntensity: .9 });
  g.add(malla(acanalado(.53, .6, 40, .012), n)); g.add(malla(new T.CylinderGeometry(.33, .4, .36, 40), n, .78));
  const s = new T.Shape(); s.moveTo(-.98, 1.36); s.lineTo(-1, 1.62); s.bezierCurveTo(-.6, 1.72, -.35, 2.02, .12, 2); s.bezierCurveTo(.72, 1.96, 1.05, 1.66, 1.12, 1.28); s.bezierCurveTo(1.12, 1.12, .96, 1.1, .86, 1.2); s.bezierCurveTo(.7, 1.36, .5, 1.3, .42, 1.05); s.lineTo(.36, .84); s.lineTo(-.34, .84); s.lineTo(-.38, 1.2); s.bezierCurveTo(-.5, 1.36, -.75, 1.36, -.98, 1.36);
  const h = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .07, bevelThickness: .1, bevelSegments: 6, curveSegments: 24 }); h.translate(0, 0, -.15); g.add(new T.Mesh(h, n));
  const l = new T.Shape(); l.moveTo(-.42, 1.32); l.bezierCurveTo(-.72, 1, -.78, .5, -1.18, -.02); l.bezierCurveTo(-1.26, -.14, -1.12, -.18, -1.02, -.1); l.bezierCurveTo(-.62, .3, -.52, .8, -.26, 1.12);
  const lg = new T.ExtrudeGeometry(l, { depth: .24, bevelEnabled: true, bevelSize: .045, bevelThickness: .06, bevelSegments: 5, curveSegments: 20 }); lg.translate(0, 0, -.12); const lm = new T.Mesh(lg, n); g.add(lm);
  const pico = malla(new T.CylinderGeometry(.15, .17, .3, 28), n, 1.49); pico.rotation.z = Math.PI / 2; pico.position.x = -1.12; g.add(pico); const boca = malla(new T.CylinderGeometry(.06, .06, .02, 20), new T.MeshStandardMaterial({ color: 0x777777, roughness: .4 }), 1.49); boca.rotation.z = Math.PI / 2; boca.position.x = -1.28; g.add(boca);
  g.userData.palanca = lm; return g;
}
const BLANCO = () => plastico(0xf6f5f0, { roughness: .42, envMapIntensity: .85 });

function botellaChica(p) { // 250 cc: gatillo o tapa
  const g = new T.Group(), perf = suave([[0, 0], [.72, .0], [.9, .05], [.985, .2], [1, .42], [1, 1.6], [1, 2.95], [.99, 3.15], [.86, 3.4], [.62, 3.82], [.47, 4.1], [.41, 4.28], [.41, 4.5]], 110);
  const liq = llenar(g, perf, p.liquido, p.hondo, 3.62); const et = poner(g, p, 1.012, .42, 2.92); const vidrio = new T.Mesh(torno(perf), cristal()); vidrio.renderOrder = 3; g.add(vidrio);
  const aro = malla(new T.TorusGeometry(.47, .045, 14, seg), cristal(0xffffff, .3, .8), 4.42); aro.rotation.x = Math.PI / 2; aro.renderOrder = 3; g.add(aro);
  const tapa = new T.Group(); tapa.position.y = 4.5;
  if (p.tapa === 'gatillo') { tapa.add(gatillo()); const c = malla(new T.CylinderGeometry(.045, .045, 4, 12), new T.MeshStandardMaterial({ color: 0xf3f0dd, roughness: .4 }), -2.05); tapa.add(c); }
  else { const m = BLANCO(); tapa.add(malla(acanalado(.52, .34, 70, .012), m, .02)); tapa.add(malla(new T.CylinderGeometry(.53, .53, .02, 60), plastico(0xcfcdc4), .4)); const t = new T.LatheGeometry([v2(0, .8), v2(.44, .8), v2(.51, .76), v2(.53, .68), v2(.53, 0)], 64); tapa.add(malla(t, m, .42)); }
  g.add(tapa); return { g, liq, etiqueta: et, vidrio: [vidrio, aro], tapa, alto: p.tapa === 'gatillo' ? 6.5 : 5.75 };
}
function botellaLitro(p) {
  const g = new T.Group(), perf = suave([[0, .04], [.6, .06], [.84, 0], [.95, .1], [1, .32], [1, .8], [1, 2], [1, 3.36], [.955, 3.42], [.955, 3.48], [1, 3.56], [1, 3.68], [.955, 3.75], [.955, 3.81], [1, 3.9], [.995, 4.02], [.93, 4.16], [.66, 4.42], [.4, 4.66], [.335, 4.76], [.335, 4.96]], 170);
  const liq = llenar(g, perf, p.liquido, p.hondo, 4.14); const et = poner(g, p, 1.01, .72, 3.33); const vidrio = new T.Mesh(torno(perf), cristal()); vidrio.renderOrder = 3; g.add(vidrio);
  const aro = malla(new T.TorusGeometry(.385, .03, 12, seg), cristal(0xffffff, .3, .8), 4.86); aro.rotation.x = Math.PI / 2; aro.renderOrder = 3; g.add(aro);
  const tapa = new T.Group(); tapa.position.y = 4.95; tapa.add(malla(acanalado(.375, .34, 56, .014), BLANCO())); g.add(tapa); return { g, liq, etiqueta: et, vidrio: [vidrio, aro], tapa, alto: 5.34 };
}
function pote(p) {
  const g = new T.Group(), perf = suave([[0, .03], [.7, .02], [.9, .06], [.985, .22], [1, .45], [1, 1.5], [1, 2.62], [.985, 2.76], [.93, 2.86], [.92, 3]], 90);
  const m = new T.MeshStandardMaterial({ color: 0xfaf6ec, roughness: .95 }), polvo = new T.Mesh(torno(perf.map(q => v2(Math.max(0, q.x - .04), Math.min(2.72, Math.max(.06, q.y))))), m); g.add(polvo);
  const et = poner(g, p, 1.012, .42, 2.52), vidrio = new T.Mesh(torno(perf), cristal(0xffffff, .05, .5)); vidrio.renderOrder = 3; g.add(vidrio);
  const tapa = new T.Group(); tapa.position.y = 2.95; tapa.add(malla(acanalado(1.015, .62, 110, .016), BLANCO())); g.add(tapa); return { g, etiqueta: et, vidrio: [vidrio], tapa, alto: 3.62, liq: { nivel() {}, grupo: polvo } };
}
function spray(p) {
  const g = new T.Group(), perf = suave([[0, .05], [.74, .04], [.9, .06], [.985, .18], [1, .36], [1, 1.6], [1, 3.05], [.985, 3.3], [.9, 3.6], [.72, 3.84], [.5, 3.98], [.44, 4.05], [.44, 4.14]], 100);
  const amb = new T.MeshPhysicalMaterial({ color: 0x5a1c08, roughness: .08, clearcoat: 1, emissive: 0x3a0d02, emissiveIntensity: .55, envMapIntensity: 1.1 }); const vidrio = new T.Mesh(torno(perf), amb); g.add(vidrio); const et = poner(g, p, 1.012, .36, 3.06);
  const tapa = new T.Group(), n = plastico(0x121212, { roughness: .38 }); tapa.position.y = 4.08; tapa.add(malla(acanalado(.47, .62, 44, .02), n)); tapa.add(malla(new T.CylinderGeometry(.2, .24, .5, 36), plastico(0x3d4248), .92)); tapa.add(malla(new T.CylinderGeometry(.25, .25, .34, 36), plastico(0x4a5057), 1.2));
  const pico = malla(new T.CylinderGeometry(.06, .06, .05, 20), plastico(0xb9bec2), 1.24); pico.rotation.x = Math.PI / 2; pico.position.z = .25; tapa.add(pico); const cap = new T.Mesh(new T.LatheGeometry([v2(0, .86), v2(.29, .86), v2(.325, .82), v2(.34, 0)], 48), cristal(0xffffff, .12, .7)); cap.position.y = .66; cap.renderOrder = 3; tapa.add(cap);
  g.add(tapa); return { g, etiqueta: et, vidrio: [vidrio], tapa, alto: 5.6, liq: { nivel() {}, grupo: new T.Group() } };
}
export function crear(p) { const o = { gatillo: botellaChica, flip: botellaChica, litro: botellaLitro, pote, spray }[p.envase]({ ...p, tapa: p.envase }); const eje = new T.Group(), k = 4.5 / o.alto; o.g.position.y = -o.alto / 2; eje.add(o.g); eje.scale.setScalar(k); const raiz = new T.Group(); raiz.add(eje); return { ...o, raiz, eje, k, ey: o.etiqueta.position.y, ty: o.tapa.position.y }; }

export function bidon(p) {
  const g = new T.Group(), s = new T.Shape(); s.moveTo(-1.5, .35); s.quadraticCurveTo(-1.5, 0, -1.15, 0); s.lineTo(1.15, 0); s.quadraticCurveTo(1.5, 0, 1.5, .35); s.lineTo(1.5, 3.35); s.quadraticCurveTo(1.5, 3.7, 1.28, 3.95); s.lineTo(.98, 4.3); s.quadraticCurveTo(.8, 4.5, .5, 4.5); s.lineTo(-.05, 4.5); s.quadraticCurveTo(-.36, 4.5, -.5, 4.25); s.quadraticCurveTo(-.6, 4, -.9, 4); s.lineTo(-1.2, 4); s.quadraticCurveTo(-1.5, 4, -1.5, 3.7); s.lineTo(-1.5, .35);
  const a = new T.Path(); a.moveTo(-.02, 3.86); a.lineTo(.72, 3.86); a.quadraticCurveTo(.94, 3.86, .92, 4); a.quadraticCurveTo(.88, 4.2, .66, 4.2); a.lineTo(.06, 4.2); a.quadraticCurveTo(-.16, 4.2, -.16, 4.02); a.quadraticCurveTo(-.16, 3.86, -.02, 3.86); s.holes.push(a);
  const m = new T.MeshPhysicalMaterial({ color: 0xf4f3ee, roughness: .5, clearcoat: .2, sheen: .3, envMapIntensity: .8 }), c = new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: true, bevelSize: .16, bevelThickness: .26, bevelSegments: 10, curveSegments: 22 }); c.translate(0, 0, -.375); g.add(new T.Mesh(c, m));
  const boca = new T.Group(); boca.position.set(-1.02, 4.12, 0); boca.add(malla(new T.CylinderGeometry(.34, .36, .22, 40), m)); const tapa = malla(acanalado(.42, .36, 36, .02), BLANCO(), .12); boca.add(tapa); g.add(boca);
  const t = etiqueta({ ...p, cont: '5 L', bio: false }, 2.35, .84), e = new T.Mesh(new T.PlaneGeometry(2.3, 2.35), new T.MeshPhysicalMaterial({ map: t, roughness: .5, clearcoat: .2 })); t.repeat.x = .87; t.offset.x = .065; e.position.set(.02, 1.72, .642); g.add(e);
  const caja = new T.Group(); g.position.y = -2.3; caja.add(g); return { raiz: caja, g, boca, tapa };
}

/* ---------- Lo que flota alrededor ---------- */
function cara(piel, pulpa, claro) {
  const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); c.translate(n / 2, n / 2); c.fillStyle = piel; c.fillRect(-n, -n, 2 * n, 2 * n); c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(0, 0, n * .475, 0, TAU); c.fill();
  const G = 10; for (let i = 0; i < G; i++) { c.save(); c.rotate(i * TAU / G); const h = TAU / G / 2 - .035, R = n * .43; c.beginPath(); c.moveTo(n * .035, 0); c.lineTo(Math.cos(-h) * R * .94, Math.sin(-h) * R * .94); c.quadraticCurveTo(R * 1.07, 0, Math.cos(h) * R * .94, Math.sin(h) * R * .94); c.closePath(); const gr = c.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, claro); gr.addColorStop(.5, pulpa); gr.addColorStop(1, claro); c.fillStyle = gr; c.fill(); c.clip(); for (let k = 0; k < 60; k++) { const a = (Math.random() - .5) * h * 2, q = R * (.15 + Math.random() * .75), l = n * (.03 + Math.random() * .05); c.strokeStyle = Math.random() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(200,80,0,.16)'; c.lineWidth = 2 + Math.random() * 3; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(a) * (q + l), Math.sin(a) * (q + l)); c.stroke(); } c.restore(); }
  return textura(cv);
}
let poros; const cascara = color => { if (!poros) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#888'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1100; i++) { c.fillStyle = `rgba(0,0,0,${.15 + Math.random() * .3})`; c.beginPath(); c.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 1.6, 0, TAU); c.fill(); } poros = new T.CanvasTexture(cv); poros.wrapS = poros.wrapT = 1000; poros.repeat.set(3, 2); } return new T.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, bumpMap: poros, bumpScale: 1.6 }); };
const memo = {}; const una = (k, f) => memo[k] || (memo[k] = f());
const FRUTA = { limon: ['#F7C600', '#FBE04A', '#FFF2A0'], naranja: ['#F57A00', '#FF9A1F', '#FFC56B'], lima: ['#5E9A12', '#A9D13C', '#DDF08C'] };
export function rodaja(f) { const [a, b, c] = FRUTA[f], m = una('c' + f, () => [cascara(a), ...[0, 1].map(() => new T.MeshPhysicalMaterial({ map: una('t' + f, () => cara(a, b, c)), roughness: .22, clearcoat: .8, emissive: b, emissiveIntensity: .16 }))]); return new T.Mesh(una('gr', () => new T.CylinderGeometry(.8, .8, .15, 64)), m); }
export function mitad(f) { const [a] = FRUTA[f]; const g = new T.Group(), s = new T.Mesh(una('gm', () => new T.SphereGeometry(.8, 48, 24, 0, TAU, Math.PI / 2, Math.PI / 2)), una('p' + f, () => cascara(a))); s.scale.y = f === 'limon' ? 1.25 : 1; rodaja(f); const t = new T.Mesh(una('gd', () => new T.CircleGeometry(.8, 64)), memo['c' + f][1]); t.rotation.x = -Math.PI / 2; g.add(s, t); return g; }
export function entera(f) { const m = new T.Mesh(una('ge', () => new T.SphereGeometry(.8, 48, 32)), una('p' + f, () => cascara(FRUTA[f][0]))); if (f === 'limon') m.scale.set(.92, 1.2, .92); return m; }
export function rulo(f) { // cáscara en espiral
  const N = 160, pos = [], idx = [], nor = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * TAU * 2.4, r = .5 + .12 * Math.sin(t * Math.PI), y = (t - .5) * 2.3, an = .23 * Math.sin(Math.PI * Math.min(1, t * 1.02 + .02)) + .02; for (const s of [-1, 1]) { pos.push(Math.cos(a) * r, y + s * an, Math.sin(a) * r); nor.push(Math.cos(a), 0, Math.sin(a)); } if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); const o = new T.Group(), a = new T.MeshPhysicalMaterial({ color: FRUTA[f][0], roughness: .4, clearcoat: .4, side: T.BackSide }), b = new T.MeshStandardMaterial({ color: 0xfff3d2, roughness: .8, side: T.FrontSide }); o.add(new T.Mesh(g, a), new T.Mesh(g, b)); return o; }
export function hoja(color = 0x4f8a2b, largo = 1.7, ancho = .36) { const g = new T.PlaneGeometry(ancho * 2, largo, 10, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / largo + .5, w = Math.pow(Math.sin(Math.PI * Math.min(.999, k * .96 + .02)), .8), x = p.getX(i) * w; p.setXYZ(i, x, p.getY(i), Math.sin(k * 2.6) * .35 + Math.abs(x) * .45); } g.computeVertexNormals(); return new T.Mesh(g, new T.MeshPhysicalMaterial({ color, roughness: .45, clearcoat: .4, side: T.DoubleSide })); }
export function lavanda() { const g = new T.Group(), tallo = new T.Mesh(new T.CylinderGeometry(.018, .025, 2.6, 8), new T.MeshStandardMaterial({ color: 0x5f8a45, roughness: .7 })); g.add(tallo); const n = 78, f = new T.InstancedMesh(new T.SphereGeometry(.085, 10, 8), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6 }), n), m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); for (let i = 0; i < n; i++) { const k = i / n, a = i * 2.4, r = .15 * (1 - k * .65); q.setFromEuler(new T.Euler(Math.sin(a) * .7, 0, -Math.cos(a) * .7)); m.compose(new T.Vector3(Math.cos(a) * r, .1 + k * 1.35, Math.sin(a) * r), q, new T.Vector3(1, 1.7, 1).multiplyScalar(1 - k * .4)); f.setMatrixAt(i, m); f.setColorAt(i, c.setHSL(.735 + Math.random() * .04, .5, .42 + Math.random() * .2)); } g.add(f); return g; }
export function burbuja() { return new T.Mesh(una('gb', () => new T.SphereGeometry(.5, 40, 28)), una('mb', () => { const m = cristal(0xffffff, .03, .5); m.iridescence = 1; m.iridescenceIOR = 1.35; m.iridescenceThicknessRange = [150, 520]; return m; })); }
export function gotaAgua(color) { return new T.Mesh(una('gg', () => new T.LatheGeometry(suave([[0, -.4], [.22, -.34], [.32, -.12], [.27, .12], [.13, .38], [0, .62]], 40), 40)), una('mg' + color, () => { const m = liquido(color, color); m.roughness = .05; return m; })); }
export function grano() { return new T.Mesh(una('gn', () => new T.IcosahedronGeometry(.11, 0)), una('mn', () => new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, flatShading: true, clearcoat: .6 }))); }
