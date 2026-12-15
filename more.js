// More homepage detail and a fuller footer
(() => {
const css = document.createElement('style');
css.textContent = `
.bp-more{margin:48px 0}.bp-more .card{padding:22px}.bp-chips{display:flex;flex-wrap:wrap;gap:10px}
.bp-more details{background:#fff;border-radius:12px;padding:16px;margin-bottom:10px;box-shadow:0 6px 18px #0b1f3f12}.bp-more summary{cursor:pointer;font-weight:700}
footer .bp-foot{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:28px;width:100%;text-align:left}
footer .bp-foot h4{margin:0 0 10px;color:#fff}footer .bp-foot button{display:block;background:none;padding:5px 0;color:#c9d8ee}footer .bp-foot p{color:#c9d8ee;line-height:1.7}
footer{flex-direction:column;align-items:stretch}`;
document.head.append(css);
const links = (title, attr, list) => `<div><h4>${title}</h4>${list.map(x => `<button ${attr}="${x}">${x}</button>`).join('')}</div>`;
document.querySelector('footer').innerHTML = `<div class="bp-foot"><div><h4>BARIPLUS</h4><p>A place to find homes, land and workspaces across Bangladesh, to buy or to rent. Browse listings, talk to an agent, pay and keep your receipts in one account.</p></div>
${links('Explore', 'data-nav', ['Home', 'Properties', 'About Us', 'Services', 'Contact'])}${links('Property types', 'data-category', ['Apartment', 'House', 'Villa', 'Land', 'Office', 'Commercial Space'])}${links('Your account', 'data-nav', ['Login', 'Register', 'Calculator'])}<div><h4>Contact (demo)</h4><p>Phone: +880 1700-000000<br>Email: info@bariplus.example<br>Office: House 00, Road 00, Gulshan, Dhaka 1212<br><a href="https://www.facebook.com/" target="_blank" rel="noopener" style="color:#f2a62b">Facebook</a></p></div></div><small>© 2026 BariPlus. All rights reserved.</small>`;
async function more() {
  const how = app.querySelector('.bp-how');
  if (!how || how.dataset.more) return;
  how.dataset.more = '1';
  const box = ([h, p]) => `<article class="card"><h3>${h}</h3><p>${p}</p></article>`;
  how.insertAdjacentHTML('afterend', `<section class="bp-more"><h2>What you can do with an account</h2><div class="grid">${[['Save favourites', 'Keep the properties you like and come back to them.'], ['Make an offer', 'Send your price and details from the Requests page.'], ['Pay your way', 'Bank transfer, mobile banking or online checkout.'], ['Keep receipts', 'Download a receipt after a payment is verified.'], ['Ask for maintenance', 'Report a problem and follow its status.'], ['Plan your loan', 'Estimate a monthly payment with the calculator.']].map(box).join('')}</div></section>
  <section class="bp-more"><h2>Common questions</h2>${[['Do I need an account to browse?', 'No. You need one to save, request or pay.'], ['How do I book a property?', 'Open the property, place an order and make the first payment shown there.'], ['Can I cancel an order?', 'Yes, while it has no verified payment. After that, contact support.'], ['When do I get my receipt?', 'As soon as your payment is verified.']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`);
  try {
    const d = await api('/site/overview');
    if (!how.isConnected || !d.cities.length) return;
    how.insertAdjacentHTML('beforebegin', `<section class="bp-more"><h2>Search by city</h2><div class="bp-chips">${d.cities.map(c => `<button data-city="${esc(c.label)}">${esc(c.label)} (${c.n})</button>`).join('')}</div></section>`);
  } catch { /* optional section */ }
}
document.addEventListener('click', e => {
  const chip = e.target.closest('[data-city]'), form = document.querySelector('#bp-search');
  if (!chip || !form) return;
  form.elements.city.value = chip.dataset.city;
  // Show both sale and rent results for a city
  form.elements.listing_type.add(new Option('Any', '')); form.elements.listing_type.value = '';
  form.requestSubmit();
});
new MutationObserver(more).observe(app, { childList: true, subtree: true });
more();
})();
