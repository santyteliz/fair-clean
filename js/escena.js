// Escena 3D única para toda la página. El scroll mueve los objetos.
import * as T from 'three';
import * as E from './envases.js';
import { PRODUCTOS, ORDEN, ESCENA } from './datos.js';

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const ficha = id => ({ ...ESCENA[id], ...(({ ingredientes, modo }) => ({ ingredientes, modo }))(PRODUCTOS.find(p => p.id === id)) });
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DIST = 16, FOV = 25, ALTO = 2 * DIST * Math.tan(FOV / 2 * Math.PI / 180);

const pausa = () => new Promise(q => setTimeout(q));
export async function iniciar(lienzo) {
  const movil = innerWidth < 800;
  E.calidad(movil ? 1024 : 2048);
  const f = document.fonts; await Promise.all([...[500, 600, 700].map(w => f.load(w + ' 20px Quicksand')), f.load('20px Firma'), E.cargarGota()]);
  await pausa(); const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.debug.checkShaderErrors = false;
  let nitidez = Math.min(devicePixelRatio, movil ? 1.75 : 2); r.setPixelRatio(nitidez); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, .1, 60); cam.position.z = DIST; await pausa(); s.environment = E.estudio(r); await pausa();
  const luz = new T.DirectionalLight(0xfff4e0, 1.5); luz.position.set(-5, 6, 8); s.add(luz); const contra = new T.DirectionalLight(0xffffff, 1.2); contra.position.set(6, 2, -5); s.add(contra);

  const fabrica = { limon: () => E.rodaja('limon'), naranja: () => E.rodaja('naranja'), lima: () => E.rodaja('lima'), rulo: () => E.rulo('limon'), hoja: () => E.hoja(), lavanda: E.lavanda, burbuja: E.burbuja, gota: () => E.gotaAgua(0xF5AE1C), grano: E.grano, media: () => E.mitad('limon'), entera: () => E.entera('naranja') };
  // Posición de lo que flota: [x, y, z, tamaño] en fracciones de pantalla
  const LUGAR = [[-.36, .27, -1, .85], [.34, .3, -2.5, .95], [.38, -.2, 1.2, .8], [-.25, -.13, 1.6, .62], [.17, .4, -3, .55], [.16, -.44, -2, .5], [-.46, -.02, -3, .6]];
  const items = [];
  // Deja texturas y programas listos en la placa para que nada se trabe al aparecer
  const calentar = async o => { o.traverse(m => { for (const q of [].concat(m.material || [])) for (const k of ['map', 'bumpMap']) if (q[k]) r.initTexture(q[k]); }); try { await r.compileAsync(o, cam, s); } catch { /* se compila al mostrarse */ } };
  function hacer(i) {
    if (items[i]) return items[i]; const id = ORDEN[i], o = E.crear(ficha(id)), fl = []; s.add(o.raiz);
    const lista = i ? [...ESCENA[id].flota, ...ESCENA[id].flota] : ['limon', 'entera', 'media', 'rulo', 'naranja', 'limon', 'naranja'];
    lista.slice(0, i && movil ? 5 : 7).forEach((q, j) => { const m = fabrica[q](), g = new T.Group(); g.add(m); m.rotation.set(j * 1.7 + .9, j * 2.1, j * .8); g.visible = false; s.add(g); fl.push({ g, m, ok: i > 0, ap: 0, l: LUGAR[j % 7], v: .12 + (j % 3) * .07, f: j * 1.9 + i, t: q === 'grano' ? 1.7 : q === 'burbuja' ? .75 : q === 'gota' ? 1.1 : 1 }); });
    return items[i] = { ...o, fl };
  }
  await pausa(); hacer(0); await pausa(); await calentar(items[0].raiz);
  // Primero la botella; las frutas entran a medida que están listas
  const frutas = async () => { for (const k of items[0].fl) { await calentar(k.g); k.ok = true; await pausa(); } };
  // El resto se arma de a uno cuando la portada ya está a la vista
  const libre = f => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 120);
  let sig = 1; const seguir = async () => { if (sig >= ORDEN.length) return; if (!items[sig]) { const o = hacer(sig); o.raiz.visible = false; await calentar(o.raiz); } sig++; libre(seguir); };
  let bid = null, bot = null; const recarga = () => { if (bid) return; bid = E.bidon(ficha('detergente')); s.add(bid.raiz); bid.raiz.visible = false; bid.tapa.visible = false; bot = E.crear(ficha('detergente')); s.add(bot.raiz); bot.raiz.visible = false; bot.tapa.visible = false; };
  const chorro = new T.Mesh(new T.CylinderGeometry(.075, .05, 1, 20, 12), new T.MeshPhysicalMaterial({ color: 0xE6D670, roughness: .1, emissive: 0xE6D670, emissiveIntensity: .2, clearcoat: 1 })); chorro.geometry.translate(0, -.5, 0); chorro.visible = false; s.add(chorro); 
  const bidones = {}; let W = 1;
  // El lienzo cubre la pantalla con la barra del navegador escondida; el encuadre usa el alto con la barra visible
  const capa = document.querySelector('.capa'); let mw = 0, mh = 0;
  const medir = f => { const w = innerWidth, h = capa.clientHeight, t = Math.max(h, lienzo.clientHeight); if (f !== true && w === mw && Math.abs(t - mh) < 2) return; mw = w; mh = t; r.setSize(w, t, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, 0, w, t); W = ALTO * cam.aspect; }; medir(true); addEventListener('resize', medir);
  // Si el equipo no llega, baja la nitidez antes que la fluidez
  let nf = 0, suma = 0; const vigilar = dt => { if (dt > .2) return; suma += dt; if (++nf < 45) return; const m = suma / nf; nf = suma = 0; const piso = movil ? 1 : .9; if (m > .0235 && nitidez > piso) { nitidez = Math.max(piso, nitidez - .25); r.setPixelRatio(nitidez); medir(true); } };

  const raton = { x: 0, y: 0, sx: 0, sy: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { raton.x = e.clientX / innerWidth - .5; raton.y = e.clientY / innerHeight - .5; } });
  let giro = 0, vgiro = 0, arr = null;
  const arrastrar = el => { el.addEventListener('pointerdown', e => { if (e.target.closest('button,a,input,label')) return; arr = e.clientX; }); addEventListener('pointermove', e => { if (arr !== null) { vgiro = (e.clientX - arr) * .011; giro += vgiro; arr = e.clientX; } }); const fin = () => arr = null; addEventListener('pointerup', fin); addEventListener('pointercancel', fin); };

  function pose(o, x, y, z, sc, rx, ry, rz) { o.raiz.position.set(x, y, z); o.raiz.scale.setScalar(sc); o.raiz.rotation.set(rx, ry, rz); }
  function despiece(o, e) { o.tapa.position.y = o.ty + 1.75 * e; const [a, b] = o.etiqueta.children; a.position.set(-1.5 * e, 0, .9 * e); a.rotation.y = -.35 * e; b.position.set(1.5 * e, 0, -.9 * e); b.rotation.y = -.35 * e; a.material.transparent = b.material.transparent = e > .01; a.material.opacity = 1; o.etiqueta.position.y = o.ey - .1 * e; }
  let ini = quieto ? 1 : 0, ant = 0;

  // st: { hero, frase, desp, linea(0..7), enLinea, recarga, enRecarga, ficha }
  function pintar(st, tiempo) {
    const real = tiempo - ant, dt = Math.min(.05, real); ant = tiempo; if (st.listo && real > 0) vigilar(real); const tt = quieto ? 0 : tiempo; if (st.listo && ini < 1) ini = Math.min(1, ini + dt / 1.5); const en = 1 - Math.pow(1 - ini, 4);
    raton.sx += (raton.x - raton.sx) * .06; raton.sy += (raton.y - raton.sy) * .06;
    if (arr === null) { giro += vgiro; vgiro *= .93; if (st.ficha == null) giro *= .965; }
    const alto = W < ALTO * .8, ap = alto ? cl(.5 / cam.aspect, .7, 1) : 1, base = Math.min(1, W / 3.4) * ap, F = st.ficha;
    ORDEN.forEach((_, i) => { const cerca = (st.enLinea && Math.abs(i - st.linea) < 1.05) || F?.i === i; const o = items[i] || (cerca ? hacer(i) : null); if (!o) return;
      let d = i - st.linea, ver = st.enLinea && Math.abs(d) < 1.05 && F == null; if (!i && !st.enLinea && !st.enRecarga && F == null) ver = true; if (F != null) ver = F.i === i;
      o.raiz.visible = ver; const flota = Math.sin(tt * .9 + i) * .07;
      if (ver && F != null) { const b = F.bidon; o.raiz.visible = !b; pose(o, alto ? 0 : -W * .24, (alto ? ALTO * .27 : 0) + flota, 0, (alto ? .5 : 1.12) * mix(.6, 1, F.k), .06, giro + mix(-1.8, -.25, F.k), -.04); despiece(o, 0); }
      else if (ver && st.enLinea) {
        const a = Math.abs(d), y = alto ? ALTO * (.07 + (1 - ap) * .06) : .1; pose(o, d * W * .95, y - a * a * 1.2 + flota, -a * 3, (alto ? .82 : 1.12) * base * (i === 4 ? .84 : 1), .05 + raton.sy * .2, d * 2.4 - .22 + giro + raton.sx * .5, -d * .5 + (i % 2 ? .07 : -.07)); despiece(o, 0);
      } else if (ver) { // el multiuso cuenta la primera parte
        const h = st.frase, q = st.desp, ex = ss(.06, .3, q) * (1 - ss(.86, 1, q)), a = ss(0, 1, h), b = ss(-.35, .06, st.despPre), sal = 1 - b;
        const x = mix(mix(alto ? 0 : W * .02, alto ? W * .22 : W * .27, a), 0, b), y = mix(mix(alto ? .7 + (1 - ap) * 1.5 : .42, alto ? -1.3 - (1 - ap) * 2 : -.3, a), alto ? .45 : -.05, b) - ex * .62;
        const sc = mix(mix(alto ? .92 : 1.12, alto ? 1.05 : 1.62, a), (alto ? .72 : 1.02), b) * mix(1, .8, ex);
        pose(o, x, y + flota * 1.5 - (1 - en) * 6, 0, sc * (alto ? Math.max(.8, Math.min(1, W / 3.4)) * mix(ap, 1, b) : 1), mix(.12, .04, b) + raton.sy * .25, mix(mix(.62, -.5, a), mix(-.3, .5, q), b) + giro + raton.sx * .6 + (1 - en) * 5, mix(mix(-.2, .24, a), 0, b)); despiece(o, ex);
      }
      o.fl.forEach((k, j) => {
        let vis = o.raiz.visible, x = k.l[0] * W * (alto ? 1.02 : 1.05), y = k.l[1] * ALTO, z = k.l[2], sc = k.l[3] * k.t * (alto ? .62 : 1);
        if (F != null) { vis = F.i === i && j < 3 && !alto; x = -W * .24 + (j - 1) * W * .19; y = [1.9, -2.4, 2.2][j]; z = -2; sc *= .7 * F.k; }
        else if (st.enLinea) { x += d * W * (1.15 + (j % 3) * .35); y += d * (j % 2 ? 2 : -2); }
        else if (!i) { const h = st.frase, q = ss(0, .3, st.desp + (st.despPre < 0 ? 0 : 0)), b = ss(-.5, .15, st.despPre); y += (h * (2.4 + j * .7) + st.hero * (.8 + j * .4)) * (1 + (j % 3) * .3); if (h > .4) y -= ALTO * 1.35 * ss(.4, 1, h); const vuelve = ss(.88, 1, st.desp); sc *= mix(1 - b * .9999, 1, vuelve); x *= mix(1 + b * .5, 1, vuelve); if (vuelve) y = k.l[1] * ALTO; sc *= ss(j * .06, .5 + j * .07, ini); }
        if (k.ok) k.ap = quieto || i ? 1 : Math.min(1, k.ap + dt / .7); sc *= 1 - Math.pow(1 - k.ap, 3); k.g.visible = vis && sc > .01; if (!k.g.visible) return;
        k.g.position.set(x + raton.sx * -(z + 4) * .25, y + Math.sin(tt * .7 + k.f) * .16 + raton.sy * (z + 4) * .2, z); k.g.scale.setScalar(sc); k.g.rotation.set(tt * k.v + st.giroScroll * .0012 * (j % 2 ? 1 : -1), tt * k.v * .8 + k.f, st.giroScroll * .0007);
      });
    });
    // Recarga: el bidón se inclina y llena la botella chica
    const R = st.enRecarga && F == null; if (R) recarga(); if (bid) bid.raiz.visible = bot.raiz.visible = R; chorro.visible = false;
    if (R) {
      const p = st.recarga, e = ss(-.25, .1, st.recPre), incl = ss(.1, .34, p) - ss(.86, 1, p) * .55, k = alto ? .42 * mix(1, ap, .6) : .78, kb = alto ? .44 * mix(1, ap, .6) : .82, bx = alto ? -W * .17 : W * .1, by = alto ? -ALTO * (.04 - (1 - ap) * .12) : -ALTO * .17, lleno = ss(.3, .88, p), ang = incl * 1.92;
      pose(bot, bx, by - (1 - e) * 5, 0, kb, .04, .25 + giro, 0); bot.liq.nivel(.04 + lleno * .95);
      const cuello = by + (4.5 - bot.alto / 2) * bot.k * kb, m = new T.Vector3(-1.02, 2.12, 0).multiplyScalar(k).applyAxisAngle(new T.Vector3(0, 0, 1), ang), rx = alto ? W * .13 : W * .3, ry = ALTO * (alto ? .17 : .1);
      const qx = bx + .06 - m.x, qy = cuello + .42 - m.y; bid.raiz.position.set(mix(rx, qx, incl) , mix(ry, qy, incl) + (1 - e) * 6, -.1); bid.raiz.rotation.set(.05, mix(-.42, -.12, incl), ang); bid.raiz.scale.setScalar(k);
      const fl = ss(.3, .36, p) * (1 - ss(.84, .89, p)); if (fl > .01) { const fondo = by + (.1 + lleno * 3.4 - bot.alto / 2) * bot.k * kb, top = cuello + .4; chorro.visible = true; chorro.position.set(bx, top, 0); chorro.scale.set(fl * (1 + Math.sin(tt * 17) * .06), Math.max(.05, top - fondo), fl); }
    }
    for (const b of Object.values(bidones)) b.raiz.visible = false;
    if (F?.bidon) { const id = ORDEN[F.i], b = bidones[id] ||= (() => { const q = E.bidon(ficha(id)); s.add(q.raiz); return q; })(); b.raiz.visible = true; b.raiz.position.set(alto ? 0 : -W * .24, alto ? ALTO * .27 : 0, 0); b.raiz.rotation.set(.05, giro - .35, 0); b.raiz.scale.setScalar(alto ? .5 : 1.08); }
    r.render(s, cam);
  }
  // Fotos fijas para la grilla, el carrito y los equipos sin 3D
  function foto(i, w, h, giroY = -.25, z = 1) { const viejo = [r.getPixelRatio(), r.getSize(new T.Vector2())]; r.setPixelRatio(1); r.setSize(w, h, false); cam.clearViewOffset(); cam.aspect = w / h; cam.updateProjectionMatrix(); s.children.forEach(o => { if (o.isGroup || o.isMesh) o.visible = false; }); const o = typeof i === 'string' ? (bidones[i] ||= (() => { const q = E.bidon(ficha(i)); s.add(q.raiz); return q; })()) : hacer(i); o.raiz.visible = true; o.raiz.position.set(0, 0, 0); o.raiz.rotation.set(.05, giroY, 0); o.raiz.scale.setScalar(z * 1.4); if (o.tapa) o.tapa.visible = true; if (o.etiqueta) despiece(o, 0); r.render(s, cam); const u = lienzo.toDataURL('image/png'); r.setPixelRatio(viejo[0]); medir(true); return u; }
  return { pintar, foto, completar: async () => { await frutas(); libre(seguir); libre(async () => { recarga(); await calentar(bid.raiz); await calentar(bot.raiz); }); }, arrastrar, reiniciarGiro: () => { giro = vgiro = 0; } };
}
export { cl, mix, ss };
