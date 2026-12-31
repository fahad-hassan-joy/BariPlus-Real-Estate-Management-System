const xField = (n, label, type = 'text') => `<label>${label}<input name="${n}" type="${type}"></label>`;
const xPick = (n, label, list) => `<label>${label}<select name="${n}">${list.map(v => `<option>${v}</option>`).join('')}</select></label>`;
const xForm = (id, body, action) => `<form class="form panel xf" id="${id}">${body}<button>${action}</button></form>`;
const xTable = rows => rows.length ? `<div class="table-wrap"><table class="table"><tr>${Object.keys(rows[0]).map(k => `<th>${k.replaceAll('_', ' ')}</th>`).join('')}</tr>${rows.map(r => `<tr>${Object.values(r).map(v => `<td>${esc(v ?? '')}</td>`).join('')}</tr>`).join('')}</table></div>` : '<p>Nothing here yet.</p>';
const xPages = {
  'Requests': async () => xForm('x-request', xPick('type', 'Type', ['Offer', 'Maintenance', 'Complaint']) + xField('listing_id', 'Property ID (needed for offers)', 'number') + xField('amount', 'Offer amount', 'number') + xField('details', 'Details'), 'Send request') + xTable((await api('/my/requests')).items),
  'My Properties': async () => xTable((await api('/my/properties')).items),
  'Service Desk': async () => xForm('x-status', xField('id', 'Request ID', 'number') + xPick('status', 'New status', ['In progress', 'Accepted', 'Rejected', 'Resolved', 'Open']), 'Update status') + xTable((await api('/requests')).items) + '<h2>Assign a property owner</h2>' + xForm('x-owner', xField('listing_id', 'Property ID', 'number') + xField('email', 'Customer email', 'email'), 'Assign owner'),
  'Accounts': async () => xForm('x-expense', xField('spent_on', 'Date', 'date') + xField('title', 'Expense') + xField('amount', 'Amount', 'number'), 'Add expense') + '<p><a href="/api/reports.pdf">Download PDF report</a></p>' + xTable((await api('/reports')).items),
  'Calculator': async () => xForm('x-emi', xField('p', 'Loan amount', 'number') + xField('r', 'Yearly interest %', 'number') + xField('y', 'Years', 'number'), 'Calculate monthly payment') + '<h2 id="x-out"></h2>'
};
const xNav = renderNav;
renderNav = function () {
  xNav();
  const links = me ? (me.role === 'Admin' ? ['Service Desk', 'Accounts'] : []) : window.__cust ? ['Requests', 'My Properties', 'Calculator'] : ['Calculator'];
  for (const l of links) if (!nav.querySelector(`[data-nav="${l}"]`)) nav.insertAdjacentHTML('beforeend', `<button data-nav="${l}">${l}</button>`);
};
const xRender = render;
render = async function () {
  const page = decodeURIComponent(location.hash.slice(1));
  if (xPages[page]) { renderNav(); try { app.innerHTML = `<h1>${page}</h1>` + await xPages[page](); } catch (e) { app.innerHTML = `<div class="notice error">${esc(e.message)}</div>`; } return; }
  await xRender(); renderNav();
  const search = app.querySelector('#search');
  if (search && !search.elements.bedrooms) search.querySelector('button').insertAdjacentHTML('beforebegin', xField('bedrooms', 'Minimum bedrooms', 'number') + xField('bathrooms', 'Minimum bathrooms', 'number') + xField('min_area', 'Minimum area (sqft)', 'number') + xField('max_area', 'Maximum area (sqft)', 'number') + '<label>Furnished<select name="furnished"><option value="">Any</option><option value="1">Yes</option><option value="0">No</option></select></label>');
};
for (const ev of ['hashchange', 'popstate']) { window.removeEventListener(ev, xRender); window.addEventListener(ev, render); }
document.addEventListener('submit', async e => {
  const f = e.target; if (!f.classList.contains('xf')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const d = Object.fromEntries(new FormData(f));
  if (f.id === 'x-emi') { const p = +d.p, r = d.r / 1200, n = d.y * 12; document.querySelector('#x-out').textContent = p > 0 && n > 0 ? `৳ ${Math.round(r ? p * r / (1 - (1 + r) ** -n) : p / n).toLocaleString()} per month` : 'Enter amount and years'; return; }
  const [url, method] = { 'x-request': ['/my/requests', 'POST'], 'x-status': ['/requests/' + d.id, 'PATCH'], 'x-owner': ['/owners', 'POST'], 'x-expense': ['/expenses', 'POST'] }[f.id];
  try { await api(url, { method, body: JSON.stringify(d) }); await render(); } catch (error) { alert(error.message); }
}, true);
const chat = document.createElement('details');
chat.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:50;background:#fff;color:#0b1f3f;border:1px solid #cbd5e1;border-radius:14px;padding:12px;max-width:min(320px,90vw)';
chat.innerHTML = '<summary>Ask BariPlus</summary><div style="max-height:260px;overflow:auto;white-space:pre-wrap"></div><form><input maxlength="500" required placeholder="Flat in Dhaka?"><button>Send</button></form>';
document.body.append(chat);
chat.querySelector('form').onsubmit = async e => {
  e.preventDefault(); e.stopPropagation();
  const input = chat.querySelector('input'), log = chat.querySelector('div'), q = input.value; input.value = '';
  const say = t => { const p = document.createElement('p'); p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; };
  say('You: ' + q);
  try { say((await api('/chat', { method: 'POST', body: JSON.stringify({ message: q }) })).reply); } catch (error) { say(error.message); }
};
render();

// Delete buttons on the admin Users and Customers tables
new MutationObserver(async () => {
  const page = decodeURIComponent(location.hash.slice(1)), table = app.querySelector('table');
  if (!me || me.role !== 'Admin' || !['Users', 'Customers'].includes(page) || !table || table.dataset.del) return;
  table.dataset.del = '1';
  const path = page === 'Users' ? '/users' : '/customers', { items } = await api(path);
  for (const row of table.querySelectorAll('tr')) {
    const item = items.find(x => [...row.cells].some(c => c.textContent.startsWith(x.email)));
    if (!item || (page === 'Users' && item.user_id === me.user_id)) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'danger'; b.textContent = 'Delete';
    b.onclick = async () => {
      if (!confirm(`Delete ${item.name}'s profile? This cannot be undone.`)) return;
      try { await api(`${path}/${item.user_id ?? item.customer_id}`, { method: 'DELETE' }); await render(); } catch (error) { alert(error.message); }
    };
    row.cells[row.cells.length - 1].append(' ', b);
  }
}).observe(app, { childList: true, subtree: true });

// Profile and password in one form with one Save button
new MutationObserver(() => {
  const current = app.querySelector('input[name=current_password]'), name = app.querySelector('input[name=name]');
  const passwordForm = current?.closest('form'), profile = name?.closest('form');
  if (!passwordForm || !profile || passwordForm === profile) return;
  const save = profile.querySelector('button');
  save.insertAdjacentHTML('beforebegin', '<h3 class="wide">Change password (leave empty to keep the current one)</h3>');
  for (const input of passwordForm.querySelectorAll('input')) { input.required = false; input.value = ''; save.before(input.closest('label')); }
  current.autocomplete = 'current-password';
  profile.querySelector('input[name=password]').autocomplete = 'new-password';
  save.textContent = 'Save changes';
  delete profile.dataset.cxform; // stop the profile-only customer handler
  profile.classList.add('bp-account');
  if (passwordForm.previousElementSibling?.tagName === 'H2') passwordForm.previousElementSibling.remove();
  passwordForm.remove();
}).observe(app, { childList: true, subtree: true });
document.addEventListener('submit', async e => {
  const form = e.target; if (!form.classList.contains('bp-account')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const { current_password, password, ...details } = Object.fromEntries(new FormData(form));
  const staff = Boolean(me);
  if ((current_password || password) && (!current_password || password.length < 8)) return alert('To change the password, enter the current one and a new one of 8 or more characters. Nothing was saved.');
  try {
    await api(staff ? '/profile' : '/customer/profile', { method: 'PATCH', body: JSON.stringify(details) });
  } catch (error) { return alert(error.message); }
  if (!password) { alert('Profile saved.'); return location.reload(); }
  try {
    await api(staff ? '/profile/password' : '/customer/password', { method: 'POST', body: JSON.stringify({ current_password, password }) });
    alert('Profile and password saved. Please log in with the new password.');
    location.hash = 'Login'; location.reload();
  } catch (error) { alert('Profile saved, but the password was not changed: ' + error.message); }
}, true);
