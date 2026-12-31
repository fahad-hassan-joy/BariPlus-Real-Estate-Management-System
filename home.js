// Homepage design + online payment button
const bpCss = document.createElement('style');
bpCss.textContent = `
#app .hero.bp{display:block;position:relative;padding:clamp(24px,5vw,60px);min-height:540px;border-radius:28px 28px 28px 4px;color:#fff;overflow:hidden;background:linear-gradient(90deg,#0b1f3fee,#0b1f3f99 55%,#0b1f3f22),url(/assets/hero-architecture.jpg) center/cover}
.bp h1{font:700 clamp(2.5rem,6vw,4.8rem)/1.05 Georgia,serif;margin:20px 0;max-width:700px;color:#fff}
.bp>p{max-width:500px;font-size:1.15rem;color:#dbe6f5;margin-bottom:44px}
.bp-search{display:grid;grid-template-columns:1fr 1.4fr 1.2fr auto;gap:12px;background:#fff;color:#0b1f3f;padding:18px;border-radius:16px;max-width:900px}
.bp-search button{background:#f2a62b;color:#0b1f3f;font-weight:700;align-self:end;padding:12px 28px}
#app .bp-types{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:34px 0}
.bp-types button{height:210px;display:flex;align-items:end;text-align:left;font:700 1.2rem Georgia,serif;border-radius:18px 18px 18px 3px;background-size:cover;background-position:center}
@media(max-width:700px){.bp-search{grid-template-columns:1fr}}`;
document.head.append(bpCss);

const bpRender = render;
render = async function () {
  await bpRender();
  const hero = app.querySelector('.hero');
  if (me || !hero || decodeURIComponent(location.hash.slice(1) || 'Home') !== 'Home') return;
  hero.classList.add('bp');
  hero.innerHTML = `<h1>Find your next address in Bangladesh</h1><p>Homes, land and workspaces to buy or rent, with a local agent for each step.</p>
  <form class="bp-search" id="bp-search"><label>I want to<select name="listing_type"><option value="Sale">Buy</option><option value="Rent">Rent</option></select></label>
  <label>City or area<input name="city" placeholder="Dhaka"></label><label>Property type<select name="category"><option value="">Any type</option>${['Apartment', 'House', 'Villa', 'Land', 'Office', 'Commercial Space'].map(x => `<option>${x}</option>`).join('')}</select></label><button>Search</button></form>`;
  app.querySelector('.category-section')?.remove();
  hero.insertAdjacentHTML('afterend', `<section class="bp-types" aria-label="Browse by property type">${[['Apartment', 'apartment'], ['House', 'house'], ['Land', 'land'], ['Office', 'office'], ['Commercial Space', 'commercial']].map(([n, f]) => `<button data-category="${n}" style="background-image:linear-gradient(#0000 40%,#0b1f3fdd),url(/assets/demo-${f}.jpg)">${n}</button>`).join('')}</section>`);
};
for (const ev of ['hashchange', 'popstate']) { window.removeEventListener(ev, bpRender); window.addEventListener(ev, render); }
document.addEventListener('submit', async e => {
  if (e.target.id !== 'bp-search') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const values = [...new FormData(e.target)];
  await go('Properties');
  setTimeout(() => { const form = app.querySelector('#search'); if (!form) return; for (const [k, v] of values) if (form.elements[k]) form.elements[k].value = v; form.requestSubmit(); }, 300);
}, true);

new MutationObserver(() => app.querySelectorAll('input[name=slip]').forEach(input => {
  const form = input.closest('form'); if (form.querySelector('.bp-pay')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bp-pay wide'; b.textContent = 'Pay online with SSLCOMMERZ';
  b.onclick = async () => { b.disabled = true; try { const r = await api(`/orders/${form.dataset.id}/sslcommerz`, { method: 'POST', body: JSON.stringify({ amount: form.elements.amount.value }) }); location.href = r.url; } catch (e) { alert(e.message); b.disabled = false; } };
  form.append(b);
})).observe(app, { childList: true, subtree: true });
render();
