import { PRODUCTOS, COMBOS, USOS, WHATSAPP, ORDEN, ESCENA } from './datos.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const plata = n => '$\u00a0' + Math.round(n).toLocaleString('es-AR');
const P = id => PRODUCTOS.find(p => p.id === id), C = id => COMBOS.find(c => c.id === id);
const hay = x => x.talles ? x.talles.some(t => t[3]) : x.stock, desde = p => (p.talles.length > 1 ? 'Desde ' : '') + plata(Math.min(...p.talles.map(t => t[2])));
const separado = c => c.trae.reduce((s, [id, t]) => s + P(id).talles[t][2], 0);
const pal = id => `--pf:${ESCENA[id].fondo};--pl:${ESCENA[id].luz};--pt:${ESCENA[id].tinta}`;
const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const img = (id, st = '') => `<img src="img/s-${id}.webp" alt="" loading="lazy" style="${st}">`;
const lista = ORDEN.map(P);

/* ---------- Contenido que sale de los datos ---------- */
// ancho aproximado de cada letra en Unbounded, para que cada nombre ocupe toda la pantalla
const lienzoTxt = document.createElement('canvas').getContext('2d');
$('#nombres').innerHTML = lista.map(p => `<span>${ESCENA[p.id].corto}</span>`).join('');
$('#datos').insertAdjacentHTML('beforeend', lista.map(p => `<div class="dato"><div class="iz"><h3>${p.nombre}</h3><p>${p.bajada}</p></div><div class="de"><b>${desde(p)}</b><button class="pill grande" data-ficha="${p.id}">${hay(p) ? 'Elegir tamaño' : 'Ver, sin stock'}</button></div></div>`).join('') + `<div class="puntos">${lista.map((p, i) => `<button data-ir="${i}" aria-label="${p.nombre}"><i></i></button>`).join('')}</div>`);
const dichos = $('.decir'); dichos.innerHTML = dichos.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
$$('.decir span').forEach(s => s.setAttribute('aria-hidden', 'true')); dichos.setAttribute('aria-label', dichos.textContent);
let filtro = 'todo';
const grilla = () => { const ps = lista.filter(p => filtro === 'todo' || p.uso === filtro); $('.grilla').innerHTML = ps.map((p, i) => { const ancha = filtro === 'todo' ? [0, 3, 4, 7].includes(i) : ps.length < 4 && (ps.length < 3 || !i); return `<button class="tarj ${ancha ? 'ancha' : ''}" data-ficha="${p.id}" style="${pal(p.id)};--gs:${(ancha ? 44 : 21) / (ESCENA[p.id].corto.length * .72)}vw">${hay(p) ? '' : '<span class="sin">Sin stock</span>'}<span class="g" aria-hidden="true">${ESCENA[p.id].corto}</span>${img(p.id)}<span></span><span class="p"><span>${p.nombre}</span><b>${desde(p)}</b></span></button>`; }).join(''); };
$('.filtros').innerHTML = Object.entries(USOS).filter(([k]) => k !== 'combos').map(([k, v]) => `<button data-uso="${k}" aria-pressed="${k === 'todo'}">${v}</button>`).join('');
$('.filtros').onclick = e => { const b = e.target.closest('button'); if (!b) return; filtro = b.dataset.uso; $$('.filtros button').forEach(x => x.setAttribute('aria-pressed', x === b)); grilla(); };
grilla();
const ALTURA = { 'jabon-ropa': 100, pisos: 100, multiuso: 80, detergente: 68, quitamanchas: 58, 'repelente-citro': 64 };
const TONO = { 'combo-ropa': 'jabon-ropa', 'combo-cocina': 'detergente', 'combo-pisos': 'pisos', 'combo-inicial': 'multiuso', 'combo-completo': 'repelente-deet' };
const grupo = (c, k = 1) => c.trae.map(([id]) => img(id, `height:${ALTURA[id] * k}%`)).join('');
$('.combos').innerHTML = COMBOS.map(c => `<div class="combo" style="${pal(TONO[c.id])}"><div class="fila">${grupo(c)}</div><div><h3>${c.nombre}</h3><p>${c.bajada}<br><b>${plata(c.precio)}</b> <del>${plata(separado(c))}</del></p>${c.stock ? `<button class="pill" data-combo="${c.id}">Agregar</button>` : `<a class="pill" href="${wa(`Hola FairClean, avisenme cuando vuelva el combo ${c.nombre}.`)}">Avisame</a>`}</div></div>`).join('');

/* ---------- Scroll ---------- */
const lenis = !quieto && window.Lenis ? new Lenis({ lerp: .11, wheelMultiplier: .95 }) : null;
const ids = ['arriba', 'frase', 'desarme', 'linea', 'recarga', 'historia', 'tienda']; let S = {}, vh = innerHeight, stops = [];
const N = lista.length;
const capa = $('.capa');
function medir() {
  vh = capa.clientHeight; const y0 = scrollY; S.pie = $('footer').getBoundingClientRect().top + y0; for (const id of ids) { const r = $('#' + id).getBoundingClientRect(); S[id] = { a: r.top + y0, h: r.height }; }
  const c = (y, f, l, t) => ({ y, c: [f, l, t].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))) });
  const E = id => [ESCENA[id].fondo, ESCENA[id].luz, ESCENA[id].tinta], m = E('multiuso'), L = S.linea, paso = (L.h - vh) / (N - 1);
  stops = [c(0, ...m), c(S.frase.a - vh * .3, ...m), c(S.frase.a + vh * .5, '#D9774F', '#F2A67E', '#3B0F07'), c(S.desarme.a - vh * .55, '#D9774F', '#F2A67E', '#3B0F07'), c(S.desarme.a + vh * .1, '#54190D', '#B04E2B', '#FFE3C2'), c(L.a - vh * .75, '#54190D', '#B04E2B', '#FFE3C2'), c(L.a - vh * .2, ...m)];
  lista.forEach((p, i) => { if (i) stops.push(c(L.a + paso * (i - .68), ...E(lista[i - 1].id)), c(L.a + paso * (i - .32), ...E(p.id))); });
  stops.push(c(S.recarga.a - vh * .7, ...E(lista[N - 1].id)), c(S.recarga.a - vh * .1, '#8BB9D6', '#D3E8F3', '#0F3650'), c(9e9, '#8BB9D6', '#D3E8F3', '#0F3650'));
  $$('#nombres span').forEach(s => { lienzoTxt.font = '900 100px Unbounded'; lienzoTxt.letterSpacing = '-7.5px'; s.style.fontSize = Math.min(innerWidth * .93 / lienzoTxt.measureText(s.textContent).width * 100, vh * (innerWidth < 800 ? .24 : .62)) + 'px'; });
}
const prog = id => (scrollY - S[id].a) / Math.max(1, S[id].h - vh);
let listo = false, esc3d = null, F = null, ultimo = -1, tick = 0; const raiz = document.documentElement.style;
const capas = { nombres: $$('#nombres span'), datos: $$('.dato'), puntos: $$('.puntos button'), notas: $$('.nota'), dichos: $$('.decir span'), dentro: $('.dentro'), cifra: $('.cifra'), cual: $('.cual'), fotos: $$('.collage img'), enorme: $$('#historia .enorme span') };
// El navegador del celular pinta sus barras (arriba y abajo) con este color
const tiendaY0 = y => y > S.tienda.a - 40, tema = $('meta[name=theme-color]'); let conBarra = false, cBarra = '', tBarra = 0;
function barra(c) { if (!conBarra || c === cBarra) return; cBarra = c; raiz.backgroundColor = c; const t = performance.now(); clearTimeout(tBarra); tBarra = setTimeout(() => tema.setAttribute('content', c), t - (barra.u || 0) > 120 ? 0 : 120); barra.u = t; }
function cuadro(ms) {
  lenis?.raf(ms); const y = scrollY, t = ms / 1000;
  // color de fondo
  let i = 1; while (i < stops.length - 1 && stops[i].y < y) i++; const a = stops[i - 1], b = stops[i], k = ss(a.y, b.y, y), col = a.c.map((q, j) => `rgb(${q.map((v, n) => Math.round(v + (b.c[j][n] - v) * k)).join()})`);
  const oscuro = y > S.historia.a - 40; barra(F ? ESCENA[ORDEN[F.i]].fondo : y + vh * .6 > S.pie ? '#8FA47D' : tiendaY0(y) ? '#FFFFFF' : oscuro ? '#8FA47D' : col[0]); if (!F) { raiz.setProperty('--f', col[0]); raiz.setProperty('--l', col[1]); raiz.setProperty('--t', col[2]); }
  const tiendaY = y > S.tienda.a - 40, h = oscuro ? (tiendaY ? '#1F2A17' : '#17240F') : ''; $('header').style.cssText = h ? `--h:${h};--hf:#fff;background:${tiendaY && y < S.pie - 60 ? '#fff' : '#8FA47D'}` : '';
  // textos
  const pf = prog('frase'), pd = prog('desarme'), pl = cl(prog('linea')), pr = prog('recarga');
  const q = pl * (N - 1), ent = Math.floor(q), linea = Math.min(N - 1, ent + ss(.22, .78, q - ent)), enLinea = y > S.linea.a - 1 && y < S.recarga.a - vh * .02, enRec = y >= S.recarga.a - vh * .5;
  if (y !== ultimo || F) {
    capas.dichos.forEach((s, j) => s.style.opacity = .13 + .87 * ss(j / 12 * .75 - .02, j / 12 * .75 + .16, pf + .12));
    capas.dentro.style.setProperty('--o', .2 * ss(-.05, .1, pd) * (1 - ss(.86, .97, pd))); capas.dentro.style.transform = `translateX(${(.5 - pd) * 16}vw)`;
    const mv = innerWidth < 800; capas.notas.forEach((n, j) => { const a0 = .2 + j * .155, v = ss(a0, a0 + .06, pd) * (1 - (mv ? ss(a0 + .13, a0 + .16, pd) : ss(.84, .9, pd))); n.style.opacity = v; n.style.transform = `translateY(${(1 - v) * 40}px)`; });
    capas.nombres.forEach((n, j) => { const d = j - linea, v = Math.abs(d) < 1; n.style.visibility = v ? 'visible' : 'hidden'; if (v) n.style.transform = `translateX(${d * 100}vw) skewX(${d * (1 - Math.abs(d)) * -40}deg)`; });
    capas.datos.forEach((n, j) => { const v = 1 - ss(.12, .4, Math.abs(j - linea)); n.style.visibility = v > .01 ? 'visible' : 'hidden'; n.style.opacity = v; n.style.transform = `translateY(${(1 - v) * 30}px)`; });
    const cerca = Math.round(linea); capas.puntos.forEach((n, j) => j === cerca ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'));
    const lleno = ss(.3, .88, pr); capas.cifra.textContent = plata(Math.round((16800 + (7020 - 16800) * lleno) / 10) * 10).replace('\u00a0', ''); capas.cual.textContent = lleno < .5 ? 'por litro, en botella de 250 cc' : 'por litro, en bidón de 5 litros';
    if (!quieto && y > S.historia.a - vh && y < S.tienda.a) { capas.fotos.forEach(f => { const r = f.parentNode.getBoundingClientRect(); f.style.transform = `translateY(${-15 * cl((vh - r.top) / (vh + r.height))}%)`; }); capas.enorme.forEach((s, j) => { const r = cl((vh - s.getBoundingClientRect().top) / vh / .75); s.style.transform = `translateX(${(1 - r) * (j % 2 ? 24 : -24)}vw)`; }); }
  }
  if (esc3d && (F || y < S.historia.a + vh * .1)) { if (F) F.k = Math.min(1, F.k + .035); esc3d.pintar({ listo, hero: cl(y / vh), frase: cl((y - S.frase.a + vh * .75) / (vh * .85)), despPre: (y - S.desarme.a) / vh, desp: cl(pd), linea, enLinea, recarga: cl(pr), recPre: (y - S.recarga.a) / vh, enRecarga: enRec, giroScroll: quieto ? 0 : y, ficha: F && { ...F, k: 1 - Math.pow(1 - F.k, 3) } }, t); }
  ultimo = y; requestAnimationFrame(cuadro);
}
const ir = y => lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo(0, y);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); const id = a.getAttribute('href').slice(1); ir(S[id].a + (id === 'linea' ? 2 : 0)); if (id === 'tienda') { const h = $('#tienda h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); } return; }
  const j = e.target.closest('[data-ir]'); if (j) return ir(S.linea.a + (S.linea.h - vh) / (N - 1) * +j.dataset.ir + 2);
  const f = e.target.closest('[data-ficha]'); if (f) return abrir(f.dataset.ficha, f, f.dataset.talle);
  const c = e.target.closest('[data-combo]'); if (c) { sumar(c.dataset.combo, 0, 1); $('#carrito').showModal(); return; }
  if (e.target.closest('[data-cerrar]') || e.target.matches('dialog')) $$('dialog[open]').forEach(d => d.close());
});

/* ---------- Ficha de producto con el envase 3D girando ---------- */
let origen = null;
function abrir(id, desdeBoton, talle) {
  const p = P(id); let t = talle ? +talle : Math.max(0, p.talles.findIndex(k => k[3])), q = 1; origen = desdeBoton; const fi = $('#ficha'); fi.style.cssText = pal(id); $('.zona .still').src = `img/s-${id}.webp`;
  $('.panel').innerHTML = `<h2 id="ft">${p.nombre}</h2><p>${p.bajada}</p><fieldset class="talles"><legend>Tamaño</legend>${p.talles.map((k, i) => `<label><input type="radio" name="talle" value="${i}" ${i === t ? 'checked' : ''}>${k[0]}<small>${k[3] ? (k[1] ? plata(k[2] / k[1]) + ' por litro' : plata(k[2])) : 'Sin stock'}</small></label>`).join('')}</fieldset><div class="compra"></div><dl><div><dt>Cómo funciona</dt><dd>${p.detalle}</dd></div><div><dt>Ingredientes</dt><dd>${p.ingredientes.join(', ')}.</dd></div><div><dt>Modo de uso</dt><dd>${p.modo.join(' ')}</dd></div>${p.bio ? '<div><dt>Certificación</dt><dd>Sello Bioproducto Argentino: insumos biológicos, renovables y nacionales.</dd></div>' : ''}</dl>`;
  const compra = () => { const k = p.talles[t]; F.bidon = !!p.bidon && k[1] >= 3; $('.compra').innerHTML = k[3] ? `<span class="cant"><button data-q="-1" aria-label="Restar uno">−</button><output>${q}</output><button data-q="1" aria-label="Sumar uno">+</button></span><button class="pill grande" data-sumar>Agregar por ${plata(k[2] * q)}</button>` : `<b>${plata(k[2])}</b><a class="pill grande" href="${wa(`Hola FairClean, avisenme cuando vuelva a haber ${p.nombre} de ${k[0]}.`)}">Avisame cuando vuelva</a>`; };
  F = { i: ORDEN.indexOf(id), k: quieto ? 1 : 0, bidon: false }; esc3d?.reiniciarGiro(); compra();
  $('.panel').onchange = e => { t = +e.target.value; compra(); }; $('.compra').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { q = cl(q + +b.dataset.q, 1, 20); compra(); $(`.compra [data-q="${b.dataset.q}"]`).focus(); } else { sumar(id, t, q); cerrar(); $('#carrito').showModal(); } };
  fi.hidden = false; document.body.classList.add('enficha'); $('#pagina').inert = $('header').inert = true; lenis?.stop(); $('.panel').scrollTop = 0; $('#ficha .cerrar').focus({ preventScroll: true });
}
function cerrar() { F = null; esc3d?.reiniciarGiro(); $('#ficha').hidden = true; document.body.classList.remove('enficha'); $('#pagina').inert = $('header').inert = false; lenis?.start(); ultimo = -1; origen?.focus({ preventScroll: true }); if (esc3d && scrollY > S.historia.a) esc3d.pintar({ linea: -9, enRecarga: false, enLinea: true, hero: 0, frase: 0, desp: 0, despPre: 0, giroScroll: 0 }, 0); }
$('#ficha .cerrar').onclick = cerrar;
addEventListener('keydown', e => { if (!F) return; if (e.key === 'Escape') cerrar(); if (e.key === 'Tab') { const f = $$('#ficha button,#ficha input:checked,#ficha a').filter(x => x.offsetParent), a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });

/* ---------- Carrito ---------- */
let carro = []; try { carro = JSON.parse(localStorage.getItem('fairclean-carro') || '[]').filter(i => P(i.id)?.talles[i.t] || C(i.id)); } catch { carro = []; }
const guardar = () => { try { localStorage.setItem('fairclean-carro', JSON.stringify(carro)); } catch { /* el carrito dura la visita */ } verCarro(); };
function sumar(id, t, q) { const i = carro.find(k => k.id === id && k.t === t); if (i) i.q = Math.min(20, i.q + q); else carro.push({ id, t, q }); guardar(); }
function verCarro() { let tot = 0, n = 0; $('#items').innerHTML = carro.map((k, i) => { const p = P(k.id), c = C(k.id), pr = p ? p.talles[k.t][2] : c.precio; tot += pr * k.q; n += k.q; return `<div class="it" style="${pal(p ? k.id : TONO[k.id])}"><div class="mini">${p ? img(p.bidon && p.talles[k.t][1] >= 3 ? 'bidon-' + k.id : k.id) : grupo(c, .85)}</div><div><b>${p ? p.nombre : 'Combo ' + c.nombre.toLowerCase()}</b><small>${p ? p.talles[k.t][0] : c.trae.length + ' productos'}</small><span class="cant"><button data-k="${i}" data-d="-1" aria-label="Restar uno">−</button><output>${k.q}</output><button data-k="${i}" data-d="1" aria-label="Sumar uno">+</button></span></div><b>${plata(pr * k.q)}</b></div>`; }).join('') || '<p>Todavía no agregaste nada.</p>'; $('#sub').textContent = plata(tot); $('#n').textContent = n; $('.df').style.display = n ? '' : 'none'; }
$('#items').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const { k: i, d } = b.dataset, k = carro[i]; k.q = Math.min(20, k.q + +d); if (k.q < 1) carro.splice(i, 1); guardar(); ($(`[data-k="${i}"][data-d="${d}"]`) || $('#carrito .pill')).focus(); };
$('#abrir').onclick = () => $('#carrito').showModal(); $('#finalizar').onclick = () => { $('#carrito').close(); $('#aviso').showModal(); }; verCarro();

/* ---------- Arranque ---------- */
history.scrollRestoration = 'manual'; lenis?.stop();
medir(); document.fonts.load('900 20px Unbounded').then(medir); let anchoAnt = innerWidth, altoAnt = vh;
addEventListener('resize', () => { if (innerWidth === anchoAnt && capa.clientHeight === altoAnt) return; medir(); anchoAnt = innerWidth; altoAnt = vh; ultimo = -1; }); new ResizeObserver(medir).observe($('#pagina'));
const carga = (async () => {
  try { const m = await import('./escena.js'); await window.intro.dibujada; const e = await m.iniciar($('#lienzo')); $$('.frente').forEach(e.arrastrar); e.arrastrar($('.zona')); esc3d = window.__escena = e; }
  catch (e) { console.info('Sin 3D, se usan fotos.', e.message); document.body.classList.add('sin3d'); }
})();
// Se entra apenas está listo. Si el equipo es lento no se espera: el envase aparece volando cuando termina
await window.intro.dicha; await Promise.race([carga, new Promise(r => setTimeout(r, 900))]);
requestAnimationFrame(cuadro); await new Promise(requestAnimationFrame);
listo = true; document.body.classList.remove('cargando'); lenis?.start(); setTimeout(() => { conBarra = true; }, quieto ? 0 : 330);
await window.intro.salir(); await carga; setTimeout(() => esc3d?.completar(), 1500);
