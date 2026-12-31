// Motion, responsive polish and extra homepage sections
(() => {
const style = document.createElement('style');
style.textContent = `
html{scroll-behavior:smooth}
button,.card,input,select{transition:translate .35s cubic-bezier(.2,.8,.2,1),scale .2s,box-shadow .35s,background-color .25s,border-color .25s}
button:hover{translate:0 -2px}button:active{scale:.96}
.card{overflow:hidden}.card:hover{translate:0 -8px;box-shadow:0 22px 44px #0b1f3f26}
.card img.photo{transition:transform .8s cubic-bezier(.2,.8,.2,1)}.card:hover img.photo{transform:scale(1.07)}
body:not(.panel-mode) nav{position:sticky;top:0;z-index:40;background:#ffffffd9;backdrop-filter:blur(14px)}
.bp-types button:hover{translate:0 -8px;box-shadow:0 20px 36px #0b1f3f40}
#app .hero.bp{isolation:isolate;background:none}
.hero.bp::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#0b1f3fee,#0b1f3f99 55%,#0b1f3f22),url(/assets/hero-architecture.jpg) center/cover;animation:bpZoom 18s ease-in-out infinite alternate}
@keyframes bpZoom{to{transform:scale(1.12)}}
.bp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;text-align:center;margin:0 0 40px;padding:28px 12px;background:#fff;border-radius:18px;box-shadow:0 10px 30px #0b1f3f12}
.bp-stats b{display:block;font:700 2.4rem Georgia,serif;color:#175ea8}
.bp-how{margin:48px 0}.bp-how ol{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:0;list-style:none;counter-reset:s}
.bp-how li{counter-increment:s;padding:26px;border-radius:18px;background:#0b1f3f;color:#dbe6f5}
.bp-how li::before{content:counter(s);display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#f2a62b;color:#0b1f3f;font-weight:700}
.bp-how h3{color:#fff}.bp-how li p{color:#dbe6f5}
@media(max-width:760px){
body:not(.panel-mode) nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:10px 12px}
body:not(.panel-mode) nav>*{flex:0 0 auto}body:not(.panel-mode) nav>strong{width:auto;flex-basis:auto;margin:0 8px 0 0}
main{padding:16px 14px 90px}
#app .bp-types{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.bp-types button{flex:0 0 70%;scroll-snap-align:start}
.bp-stats{grid-template-columns:repeat(2,1fr)}.bp-how ol{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}}`;
document.head.append(style);
const still = document.createElement('style');
still.textContent = 'body.bp-static *,body.bp-static *::before,body.bp-static *::after{animation:none!important;transition:none!important;translate:none!important;scale:none!important}body.bp-static .card:hover img.photo{transform:none}body.bp-static .bp-sky,body.bp-static .bp-bar{display:none}';
document.head.append(still);
const dashboards = ['My Dashboard', 'Saved', 'My Orders', 'My Account', 'Requests', 'My Properties'];
window.bpStatic = target => {
  const on = Boolean(me) || dashboards.includes(target ?? decodeURIComponent(location.hash.slice(1)));
  if (target === undefined) document.body.classList.toggle('bp-static', on);
  return on;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.2,.8,.2,1)', seen = new WeakSet();
const rise = (el, delay = 0) => calm || bpStatic() || el.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay, easing: ease, fill: 'backwards' });
const reveal = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach((x, i) => { reveal.unobserve(x.target); rise(x.target, i * 80); }));
const countUp = el => { const end = Number(el.dataset.n), start = performance.now(); const step = t => { const k = calm ? 1 : Math.min(1, (t - start) / 1200); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };

async function extendHome() {
  const types = app.querySelector('.bp-types');
  if (!types || types.dataset.done) return;
  types.dataset.done = '1';
  const how = `<section class="bp-how"><h2>How buying or renting works</h2><ol>${[['Search and save', 'Filter by city, budget and size, then save the homes you like.'], ['Talk to an agent', 'Ask questions and arrange a time to see the property.'], ['Pay and get a receipt', 'Pay by bank, mobile banking or online, and download your receipt.']].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>`;
  const cta = app.querySelector('.closing-cta');
  cta ? cta.insertAdjacentHTML('beforebegin', how) : app.insertAdjacentHTML('beforeend', how);
  try {
    const d = await api('/site/overview');
    if (!types.isConnected) return;
    types.insertAdjacentHTML('afterend', `<section class="bp-stats">${[['listings', 'Properties listed'], ['forSale', 'For sale'], ['forRent', 'For rent'], ['agents', 'Local agents']].map(([k, label]) => `<div><b data-n="${Number(d[k]) || 0}">0</b>${label}</div>`).join('')}</section>`);
    types.nextElementSibling.querySelectorAll('b').forEach(countUp);
  } catch { /* the page works without the counts */ }
}
function enhance() {
  bpStatic();
  app.querySelectorAll('.ab-card,.ab-step,.ab-stat,.ab-person,.ab-faq,.ab-cta,.ab-hero,.card,.panel,.hero,.bp-types button,.bp-stats,.bp-how li,.closing-cta,h1,h2,.table-wrap').forEach(el => { if (!seen.has(el)) { seen.add(el); reveal.observe(el); } });
  extendHome();
}
new MutationObserver(enhance).observe(app, { childList: true, subtree: true });
enhance();
})();
