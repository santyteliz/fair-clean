// Animación de entrada. Se carga sola y primero, sin esperar al 3D.
window.intro = (() => {
  let repetida = false; try { repetida = !!sessionStorage.getItem('entrada'); sessionStorage.setItem('entrada', '1'); } catch { /* sin almacenamiento */ }
  const el = document.getElementById('intro'), telon = el.querySelector('path'), logo = el.querySelector('.logo'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const espera = ms => new Promise(r => setTimeout(r, ms)); let saltar; const salto = new Promise(r => saltar = r); el.addEventListener('click', () => saltar());
  // Telón verde con un agujero en forma de gota de escala k
  const pintar = k => {
    const w = innerWidth, h = innerHeight + 200, x = w / 2, y = innerHeight * .46, n = v => (v * k).toFixed(1); let d = `M-9-99H${w + 9}V${h}H-9Z`;
    if (k > .001) { const p = (a, b) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`; d += `M${p(0, -100)}C${p(10, -72)} ${p(62, -42)} ${p(62, 8)}A${n(62)} ${n(62)} 0 1 1 ${p(-62, 8)}C${p(-62, -42)} ${p(-10, -72)} ${p(0, -100)}Z`; }
    telon.setAttribute('d', d);
  };
  pintar(0);
  const fuera = () => el.remove();
  return {
    dibujada: quieto ? Promise.resolve() : Promise.race([espera(620), salto]),
    dicha: quieto ? espera(200) : Promise.race([espera(repetida ? 1000 : 1950), salto]),
    salir: () => new Promise(fin => {
      el.classList.add('fin'); if (quieto) { fuera(); return fin(); }
      logo.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'both' });
      const t0 = performance.now(), max = Math.hypot(innerWidth, innerHeight) / 52, paso = t => { const k = Math.min(1, Math.max(0, (t - t0 - 40) / 760)), e = k * k * k * (k * (k * 6 - 15) + 10); pintar(e * max); k < 1 ? requestAnimationFrame(paso) : (fuera(), fin()); }; requestAnimationFrame(paso);
    }),
  };
})();
