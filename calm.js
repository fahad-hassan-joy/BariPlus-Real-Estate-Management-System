// Slow, flowing motion layer
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const css = document.createElement('style');
css.textContent = `
html{background:#f3f7fb}body:not(.panel-mode){background:transparent}
.bp-sky{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.bp-sky i{position:absolute;width:60vmax;height:60vmax;border-radius:50%;opacity:.32;animation:bpDrift 22s ease-in-out infinite alternate}
.bp-sky i:nth-child(1){background:radial-gradient(#8ec5ff,#8ec5ff00 68%);top:-20vmax;left:-15vmax}
.bp-sky i:nth-child(2){background:radial-gradient(#ffd89a,#ffd89a00 68%);bottom:-25vmax;right:-20vmax;animation-duration:28s}
.bp-sky i:nth-child(3){background:radial-gradient(#a6ead2,#a6ead200 68%);top:35vh;left:30vw;animation-duration:34s}
@keyframes bpDrift{50%{transform:translate(14vw,10vh) scale(1.2)}to{transform:translate(-10vw,16vh) scale(.9)}}
.bp-bar{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#175ea8,#f2a62b);z-index:60}
button,.card{transition-duration:.6s!important}
.bp-word{display:inline-block;white-space:pre;animation:bpWord 1.4s cubic-bezier(.16,1,.3,1) backwards}
@keyframes bpWord{from{opacity:0;transform:translateY(.8em) rotate(4deg);filter:blur(12px)}}
.bp>p,.bp-search{animation:bpWord 1.5s .7s cubic-bezier(.16,1,.3,1) backwards}
.bp-search button,.closing-cta button{position:relative;overflow:hidden}
.bp-search button::after,.closing-cta button::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,#0000 30%,#fff9 50%,#0000 70%);transform:translateX(-100%);animation:bpShine 3.8s ease-in-out infinite}
@keyframes bpShine{55%,100%{transform:translateX(100%)}}
.bp-how li::before{animation:bpFloat 4s ease-in-out infinite alternate}
@keyframes bpFloat{to{transform:translateY(-8px)}}
details[open]>:not(summary){animation:bpWord .7s cubic-bezier(.16,1,.3,1) backwards}`;
document.head.append(css);
document.body.insertAdjacentHTML('beforeend', '<div class="bp-sky" aria-hidden="true"><i></i><i></i><i></i></div><div class="bp-bar" aria-hidden="true"></div>');
const bar = document.querySelector('.bp-bar');
const flow = target => bpStatic(target) || app.animate([{ opacity: 0, transform: 'translateY(36px) scale(.98)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 1100, easing: 'cubic-bezier(.16,1,.3,1)' });
document.addEventListener('click', e => { if (e.target.closest('[data-nav],[data-action^="page"],[data-action^="detail"],[data-category]')) flow(e.target.closest('[data-nav]')?.dataset.nav); }, true);
addEventListener('popstate', () => flow());
addEventListener('scroll', () => {
  bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
  const hero = app.querySelector('.hero.bp h1');
  if (hero) hero.style.translate = `0 ${Math.min(scrollY, 500) * .18}px`;
}, { passive: true });
// Cards drift in again each time they return to the screen
const seen = new WeakSet();
const again = new IntersectionObserver(list => list.forEach((x, i) => {
  const el = x.target;
  if (!x.isIntersecting) { el.dataset.away = '1'; return; }
  if (el.dataset.away && !bpStatic()) el.animate([{ opacity: .1, transform: 'translateY(50px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  delete el.dataset.away;
}));
const watch = () => {
  app.querySelectorAll('.ab-card,.ab-step,.ab-stat,.ab-person,.ab-cta,.ab-hero,.card,.bp-types button,.bp-how li,.bp-stats,.closing-cta').forEach(el => { if (!seen.has(el)) { seen.add(el); again.observe(el); } });
  const h = app.querySelector('.hero.bp h1');
  if (h && !h.querySelector('.bp-word')) h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="bp-word" style="animation-delay:${i * .12}s">${w}</span>`).join(' ');
};
new MutationObserver(watch).observe(app, { childList: true, subtree: true });
watch();
})();
