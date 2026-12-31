// Every box follows the cursor: 3D tilt, lift and a glowing border
(() => {
const boxes = '.ab-card,.ab-step,.ab-stat,.ab-person,.ab-faq>*,.ab-cta,.ab-hero,.card,.panel,.stat,.table-wrap,.bp-types button,.bp-stats>div,.bp-how li,.bp-search,.closing-cta,.hero';
const list = boxes.split(',');
const on = list.map(s => `${s}.bp-live`).join(',');
const css = document.createElement('style');
css.textContent = `
${on}{box-shadow:0 28px 55px #0b1f3f33,0 0 0 1px #4f9cff55!important;z-index:5}
${list.filter(s => s !== '.hero').map(s => `${s}.bp-live::after`).join(',')}{content:"";position:absolute;inset:0;border-radius:inherit;padding:3px;pointer-events:none;
background:radial-gradient(220px circle at var(--x) var(--y),#f2a62b,#4f9cff 45%,#0000 75%);
-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
${list.filter(s => s !== '.hero').join(',')}{position:relative}
.bp-stats>div{padding:14px;border-radius:14px}
nav button:hover{translate:0 -4px;scale:1.08}
input:hover,select:hover,textarea:hover{translate:0 -2px;border-color:#4f9cff;box-shadow:0 8px 20px #175ea826}
input:focus,select:focus,textarea:focus{box-shadow:0 0 0 4px #4f9cff40}
tr{transition:background-color .35s}tr:hover{background:#e8f2ff}`;
document.head.append(css);
let live = null;
const rest = () => { if (!live) return; live.classList.remove('bp-live'); live.style.transform = ''; live = null; };
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const el = bpStatic() ? null : e.target.closest?.(boxes);
  if (el !== live) rest();
  if (!el) return;
  if (el !== live) { live = el; el.classList.add('bp-live'); el.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1), box-shadow .45s, translate .5s'; }
  const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  el.style.setProperty('--x', x + 'px'); el.style.setProperty('--y', y + 'px');
  // Large boxes tilt less; a box being typed in stays still
  if (el.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) { el.style.transform = ''; return; }
  const max = Math.max(2, Math.min(16, 5000 / r.width));
  el.style.transform = `perspective(900px) rotateX(${(.5 - y / r.height) * max}deg) rotateY(${(x / r.width - .5) * max}deg) scale(${r.width < 450 ? 1.05 : 1.012})`;
}, { passive: true });
document.documentElement.addEventListener('pointerleave', rest);
})();
