// BARIPLUS v3 — customer accounts, bank/mobile-banking payments, orders, receipts
(() => {
let cust = null, saved = new Set();
const money = v => '৳ ' + Number(v || 0).toLocaleString();
const pageName = () => decodeURIComponent(location.hash.slice(1) || (me ? 'Dashboard' : 'Home'));
const STAFF = ['Orders & Payments', 'Bank Accounts', 'Customers'], CUST = ['My Orders', 'Saved', 'My Account'];
const st = s => `<span class="pill ${s.replace(/ /g, '')}">${esc(s)}</span>`;
const prog = o => `<div class="bar" style="margin:8px 0"><i style="width:${Math.min(100, o.paid_amount / o.total_price * 100)}%"></i></div><p class="small">${money(o.paid_amount)} paid of ${money(o.total_price)} · balance ${money(Math.max(0, o.total_price - o.paid_amount))}</p>`;
const field = (n, l, t = 'text', v = '', extra = '') => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${extra}></label>`;
const s2 = document.createElement('style');
s2.textContent = `.PendingPayment,.Submitted{background:#fff4de!important;color:#8a6516!important}.PartiallyPaid{background:#e8f1fb!important;color:#1d4d85!important}.Verified,.Paid{background:#e5f5ec!important;color:#1d714b!important}.Rejected,.Cancelled,.Inactive{background:#fdecee!important;color:#ab3849!important}.acct{border:1px solid #d7e0ec;border-radius:12px;padding:12px;margin:8px 0;background:#f7f9fc}.cx-save{margin-top:8px}`;
document.head.append(s2);

// ---- navigation
renderNav = function () {
  const links = me ? (me.role === 'Admin'
    ? ['Dashboard', 'Users', 'Property Listings', 'Orders & Payments', 'Customers', 'Bank Accounts', 'Leads', 'Viewings', 'Leases & Rent', 'Messages', 'Enquiries', 'Website Content', 'Tasks', 'Automation', 'Notifications', 'My Profile', 'Logout']
    : ['Dashboard', 'My Listings', 'Add Listing', 'Orders & Payments', 'Leads', 'Viewings', 'Leases & Rent', 'Messages', 'Notifications', 'My Profile', 'Logout'])
    : cust ? ['Home', 'Properties', 'About Us', 'Services', 'Contact', 'Saved', 'My Orders', 'My Account', 'Logout']
    : ['Home', 'Properties', 'About Us', 'Services', 'Contact', 'Login', 'Register'];
  document.body.classList.toggle('panel-mode', !!me);
  const cur = pageName(), unread = window.__bpUnread || 0;
  nav.innerHTML = '<strong>BARIPLUS</strong>' + links.map(l => `<button data-nav="${l}" class="${cur === l ? 'selected' : ''}" ${cur === l ? 'aria-current="page"' : ''}>${l}${l === 'Notifications' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`).join('');
};
const oldCard = card;
card = function (item) { let h = oldCard(item); if (cust) h = h.replace(/<\/article>$/, `<button class="secondary cx-save" data-cx="save:${item.listing_id}">${saved.has(item.listing_id) ? '♥ Saved' : '♡ Save'}</button></article>`); return h; };
async function loadSaved() { try { saved = new Set((await api('/favorites')).ids); } catch {} }

// ---- customer pages
const pages = {
async 'My Orders'() {
  const [d, b, n] = await Promise.all([api('/my/orders'), api('/bank-accounts'), api('/customer/notices')]);
  const accts = b.items;
  app.innerHTML = `<h1>My Orders</h1>${n.items.length ? `<section class="panel"><b>Updates</b>${n.items.slice(0, 4).map(x => `<p class="small"><b>${esc(x.title)}</b> — ${esc(x.body)} <span class="muted">${esc(x.created_at)}</span></p>`).join('')}</section>` : ''}
  ${d.items.map(o => { const open = ['Pending Payment', 'Partially Paid'].includes(o.status), inflight = o.payments.filter(p => p.status === 'Submitted').reduce((a, p) => a + p.amount, 0), rem = o.total_price - o.paid_amount - inflight, first = o.paid_amount + inflight === 0;
  return `<article class="panel"><div class="row"><h3 style="margin:0">${esc(o.title)}</h3>${st(o.status)}</div><p class="small">Order #${o.order_id} · ${esc(o.type)} · ${esc(o.city)}</p>${prog(o)}
  ${o.payments.length ? `<div class="table-wrap"><table class="table"><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>Status</th><th></th></tr>${o.payments.map(p => `<tr><td>${esc(p.submitted_at.slice(0, 10))}</td><td>${money(p.amount)}</td><td>${esc(p.method)}</td><td>${esc(p.reference)}</td><td>${st(p.status)}${p.status === 'Rejected' && p.note ? `<br><small>${esc(p.note)}</small>` : ''}</td><td>${p.status === 'Verified' ? `<a href="/api/receipts/${p.payment_id}" target="_blank" rel="noopener">Receipt</a>` : ''}</td></tr>`).join('')}</table></div>` : ''}
  ${open && rem > 0.005 ? `<details ${first ? 'open' : ''}><summary>Make a payment</summary><div>${accts.map(a => `<div class="acct"><b>${esc(a.method)} — ${esc(a.bank_name)}</b><br>${esc(a.account_name)} · <b>${esc(a.account_number)}</b>${a.branch ? ' · ' + esc(a.branch) : ''}${a.routing ? ' · Routing ' + esc(a.routing) : ''}<br><small>${esc(a.instructions)}</small></div>`).join('')}</div>
  <form data-cxform="pay" data-id="${o.order_id}" class="form two"><label>Paid to<select name="bank_account_id">${accts.map(a => `<option value="${a.account_id}">${esc(a.method)} — ${esc(a.bank_name)}</option>`).join('')}</select></label>${field('amount', `Amount (max ${money(rem)}${first ? `, min ${money(Math.min(rem, o.total_price * d.token_percent / 100))}` : ''})`, 'number', Math.round(first ? Math.min(rem, o.total_price * d.token_percent / 100) : rem), 'min="1" step="any" required')}${field('reference', 'Transaction ID / reference', 'text', '', 'required maxlength="60"')}${field('payer_name', 'Sender name', 'text', cust.name)}<label class="wide">Payment slip / screenshot (optional, JPG/PNG/WebP, max 5 MB)<input name="slip" type="file" accept="image/jpeg,image/png,image/webp"></label><button class="wide">Submit payment for verification</button></form><p class="small muted">Transfer the money using your bank or mobile-banking app first, then submit the reference here. Our team verifies it and issues a receipt.</p></details>` : ''}
  ${o.status === 'Pending Payment' ? `<button class="danger" data-cx="cancel:${o.order_id}">Cancel order</button>` : ''}</article>`; }).join('') || '<p>No orders yet. Open a property and choose “Buy / Reserve”.</p>'}`;
},
async Saved() {
  await loadSaved(); const d = await api('/favorites');
  app.innerHTML = `<h1>Saved properties</h1><div class="grid">${d.items.map(card).join('') || '<p>You have not saved anything yet.</p>'}</div>`;
},
async 'My Account'() {
  const n = await api('/customer/notices');
  app.innerHTML = `<h1>My Account</h1><div class="cols"><form data-cxform="profile" class="form panel"><h2 style="margin-top:0">Your information</h2><p class="small muted">${esc(cust.email)}</p>${field('name', 'Full name', 'text', cust.name, 'required')}${field('phone', 'Phone', 'text', cust.phone || '')}${field('nid', 'National ID / passport', 'text', cust.nid || '')}<label>Address<textarea name="address">${esc(cust.address || '')}</textarea></label><button>Save</button></form>
  <form data-cxform="password" class="form panel"><h2 style="margin-top:0">Change password</h2>${field('current_password', 'Current password', 'password', '', 'required')}${field('password', 'New password (8+ chars)', 'password', '', 'required minlength="8"')}<button>Update password</button></form></div>
  <h2>Recent updates</h2>${n.items.map(x => `<p class="small"><b>${esc(x.title)}</b> — ${esc(x.body)} <span class="muted">${esc(x.created_at)}</span></p>`).join('') || '<p class="muted">Nothing yet.</p>'}`;
}};

// ---- staff pages
const spages = {
async 'Orders & Payments'() {
  const [d, s] = await Promise.all([api('/orders'), api('/orders/stats')]), adm = me.role === 'Admin';
  app.innerHTML = `<h1>Orders &amp; Payments</h1><div class="stats"><div class="card stat">Verified revenue<strong>${money(s.revenue)}</strong></div><div class="card stat">Awaiting verification<strong>${s.awaiting.n}</strong><small>${money(s.awaiting.amt)}</small></div><div class="card stat">Open orders<strong>${s.openOrders}</strong></div><div class="card stat">Fully paid<strong>${s.sold}</strong></div></div>
  ${d.items.map(o => `<article class="panel"><div class="row"><h3 style="margin:0">${esc(o.title)}</h3>${st(o.status)}</div><p class="small">Order #${o.order_id} · ${esc(o.type)} · <b>${esc(o.customer_name)}</b> · ${esc(o.customer_email)} ${esc(o.customer_phone || '')}${o.customer_nid ? ' · NID ' + esc(o.customer_nid) : ''}</p>${prog(o)}
  ${o.payments.length ? `<div class="table-wrap"><table class="table"><tr><th>Date</th><th>Amount</th><th>Via</th><th>Reference / sender</th><th>Slip</th><th>Status</th><th></th></tr>${o.payments.map(p => `<tr><td>${esc(p.submitted_at.slice(0, 10))}</td><td>${money(p.amount)}</td><td>${esc(p.method)}<br><small>${esc(p.bank_name)}</small></td><td>${esc(p.reference)}<br><small>${esc(p.payer_name || '')}</small></td><td>${p.slip_path ? `<a href="/api/slips/${p.payment_id}" target="_blank" rel="noopener">View</a>` : '—'}</td><td>${st(p.status)}${p.note ? `<br><small>${esc(p.note)}</small>` : ''}</td><td>${adm && p.status === 'Submitted' ? `<button data-cx="verify:${p.payment_id}">Verify</button> <button class="danger" data-cx="reject:${p.payment_id}">Reject</button>` : p.status === 'Verified' ? `<a href="/api/receipts/${p.payment_id}" target="_blank" rel="noopener">Receipt</a>` : ''}</td></tr>`).join('')}</table></div>` : ''}
  ${adm && o.status !== 'Cancelled' ? `<button class="danger" data-cx="staffcancel:${o.order_id}:${o.paid_amount > 0 ? 1 : 0}">Cancel order</button>` : ''}</article>`).join('') || '<p>No orders yet.</p>'}`;
},
async 'Bank Accounts'() {
  if (me.role !== 'Admin') return go('Dashboard');
  const d = await api('/bank-accounts/manage');
  app.innerHTML = `<h1>Bank &amp; Payment Accounts</h1><p class="page-intro">Customers see the active accounts below when they pay. Replace the DEMO entries with your real details. BARIPLUS does not move money itself: customers pay with their own bank or mobile-banking app, then you verify the reference.</p>
  <details class="panel"><summary>+ Add account</summary><form data-cxform="bank" class="form two"><label>Method<select name="method">${['Bank Transfer', 'bKash', 'Nagad', 'Rocket', 'Cheque', 'Card'].map(m => `<option>${m}</option>`).join('')}</select></label>${field('bank_name', 'Bank / provider', 'text', '', 'required')}${field('account_name', 'Account name', 'text', '', 'required')}${field('account_number', 'Account / wallet number', 'text', '', 'required')}${field('branch', 'Branch')}${field('routing', 'Routing no.')}<label class="wide">Instructions for customers<textarea name="instructions"></textarea></label><button class="wide">Add account</button></form></details>
  ${d.items.map(a => `<article class="panel"><div class="row"><b>${esc(a.method)} — ${esc(a.bank_name)}</b>${st(a.status)}</div><p>${esc(a.account_name)} · ${esc(a.account_number)} ${a.branch ? '· ' + esc(a.branch) : ''}<br><small>${esc(a.instructions)}</small></p><div class="row"><button class="secondary" data-cx="bank-toggle:${a.account_id}:${a.status === 'Active' ? 'Inactive' : 'Active'}">${a.status === 'Active' ? 'Deactivate' : 'Activate'}</button><button class="danger" data-cx="bank-del:${a.account_id}">Delete</button></div></article>`).join('')}`;
},
async Customers() {
  if (me.role !== 'Admin') return go('Dashboard');
  const d = await api('/customers?search=' + encodeURIComponent(window.__custSearch || ''));
  app.innerHTML = `<h1>Customers</h1><form data-cxform="csearch" class="inline"><label>Search<input name="search" value="${esc(window.__custSearch || '')}" placeholder="name or email"></label><button>Search</button></form><div class="table-wrap"><table class="table"><tr><th>Name</th><th>Contact</th><th>NID</th><th>Orders</th><th>Paid</th><th>Joined</th><th>Status</th><th></th></tr>${d.items.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.email)}<br><small>${esc(c.phone || '')}</small></td><td>${esc(c.nid || '')}</td><td>${c.orders}</td><td>${money(c.paid)}</td><td>${esc(c.created_at.slice(0, 10))}</td><td>${st(c.status)}</td><td><button class="secondary" data-cx="cust:${c.customer_id}:${c.status === 'Active' ? 'Inactive' : 'Active'}">${c.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('') || '<tr><td colspan="8">No customers yet.</td></tr>'}</table></div><p><a href="/api/export/customers"><button class="secondary" type="button">Customers PDF</button></a> <a href="/api/export/orders"><button class="secondary" type="button">Orders PDF</button></a></p>`;
}};

// ---- render wrapper
const prev = render;
render = async function () {
  const page = pageName();
  const run = async fn => { renderNav(); app.innerHTML = notice + '<p class="muted">Loading…</p>'; notice = ''; try { await fn(); } catch (e) { app.innerHTML = `<div class="notice error">${esc(e.message)}</div>`; } };
  if (me && STAFF.includes(page)) return run(spages[page]);
  if (!me && CUST.includes(page)) { if (!cust) return go('Login'); return run(pages[page]); }
  await prev();
  try {
    if (page === 'Register' && !me) {
      app.querySelector('.page-intro')?.replaceChildren('Create a customer account to save properties and buy or reserve online.');
      app.querySelector('input[name="email"]')?.closest('label')?.insertAdjacentHTML('afterend', field('phone', 'Phone (optional)'));
    }
    if (page === 'Login' && !me) app.querySelector('.page-intro')?.replaceChildren('Sign in as a customer or staff member.');
    if (page === 'Dashboard' && me) { const s = await api('/orders/stats'); app.insertAdjacentHTML('beforeend', `<h2>Sales &amp; payments</h2><div class="stats"><div class="card stat">Verified revenue<strong>${money(s.revenue)}</strong></div><div class="card stat">Payments to verify<strong>${s.awaiting.n}</strong></div><div class="card stat">Open orders<strong>${s.openOrders}</strong></div><div class="card stat">Fully paid orders<strong>${s.sold}</strong></div>${s.customers != null ? `<div class="card stat">Customers<strong>${s.customers}</strong></div>` : ''}</div>`); }
    if (!me && page.startsWith('detail:')) {
      const id = page.split(':')[1];
      app.querySelector('.panel')?.insertAdjacentHTML('beforeend', `<div class="detail-cta"><p>Ready to move forward? ${cust ? 'Reserve this property and pay by bank transfer or mobile banking.' : 'Create an account or sign in to buy or reserve this property online.'}</p>${cust ? `<button data-cx="order:${id}">Buy / Reserve</button> <button class="secondary" data-cx="save:${id}">♡ Save</button>` : `<button data-cx="goto:Login">Sign in to buy</button> <button class="secondary" data-cx="goto:Register">Create account</button>`}</div>`);
    }
  } catch {}
};
window.removeEventListener('popstate', window.__bpRender); window.removeEventListener('hashchange', window.__bpRender);
window.addEventListener('popstate', render); window.addEventListener('hashchange', render); window.__bpRenderC = render;
Object.defineProperty(window, '__cust', { get: () => cust }); window.__setCust = c => { cust = c; };

// ---- events
const post = (u, b) => api(u, { method: 'POST', body: JSON.stringify(b || {}) });
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-cx], [data-nav="Logout"]'); if (!el) return;
  if (!el.dataset.cx) { if (!cust || me) return; e.stopImmediatePropagation(); try { await post('/customer/logout'); } catch {} cust = null; saved = new Set(); notice = ''; return go('Home'); }
  const [a, x, y] = el.dataset.cx.split(':');
  try {
    if (a === 'goto') return go(x);
    if (a === 'save') { const r = await post('/favorites/' + x); r.saved ? saved.add(+x) : saved.delete(+x); if (pageName() === 'Saved' || !pageName().startsWith('detail:')) return render(); el.textContent = r.saved ? '♥ Saved' : '♡ Save'; return; }
    if (a === 'order') { await post('/orders', { listing_id: +x }); return go('My Orders'); }
    if (a === 'cancel') { if (!confirm('Cancel this order?')) return; await post(`/orders/${x}/cancel`); return msg('Order cancelled.'); }
    if (a === 'verify') { await post(`/order-payments/${x}/verify`); return msg('Payment verified. Receipt issued and customer notified.'); }
    if (a === 'reject') { const note = prompt('Reason for rejecting this payment (shown to the customer):'); if (!note) return; await post(`/order-payments/${x}/reject`, { note }); return msg('Payment rejected.'); }
    if (a === 'staffcancel') { const paid = y === '1'; if (!confirm(paid ? 'This customer has already paid. Cancel anyway? You must arrange the refund manually.' : 'Cancel this order?')) return; await post(`/orders/${x}/staff-cancel`, { confirm_refund: paid }); return msg('Order cancelled.'); }
    if (a === 'bank-toggle') { await api('/bank-accounts/' + x, { method: 'PATCH', body: JSON.stringify({ status: y }) }); return msg('Account updated.'); }
    if (a === 'bank-del') { if (!confirm('Delete this account?')) return; await api('/bank-accounts/' + x, { method: 'DELETE' }); return msg('Account deleted.'); }
    if (a === 'cust') { await api('/customers/' + x, { method: 'PATCH', body: JSON.stringify({ status: y }) }); return msg('Customer updated.'); }
  } catch (err) { msg(err.message, true); }
}, true);
document.addEventListener('submit', async e => {
  const f = e.target, kind = f.dataset?.cxform, isLogin = f.id === 'login' && !me, isReg = f.id === 'register' && !me;
  if (!kind && !isLogin && !isReg) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const data = Object.fromEntries(new FormData(f));
  try {
    if (isLogin) {
      try { const r = await api('/auth/login', { method: 'POST', body: JSON.stringify(data) }); me = r.user; return go('Dashboard'); }
      catch (staffErr) { try { const r = await post('/customer/login', data); cust = r.customer; await loadSaved(); return go('My Dashboard'); } catch { const m = await window.__agentStatus?.(data); throw m ? new Error(m) : staffErr; } }
    }
    if (isReg) { const r = await post('/customer/register', data); cust = r.customer; return go('My Dashboard'); }
    if (kind === 'pay') { await api(`/orders/${f.dataset.id}/payments`, { method: 'POST', body: new FormData(f) }); return msg('Payment submitted. We will verify it shortly.'); }
    if (kind === 'profile') { cust = (await api('/customer/profile', { method: 'PATCH', body: JSON.stringify(data) })).customer; return msg('Profile saved.'); }
    if (kind === 'password') { await post('/customer/password', data); cust = null; return go('Login'); }
    if (kind === 'bank') { await post('/bank-accounts', data); return msg('Account added.'); }
    if (kind === 'csearch') { window.__custSearch = data.search; return render(); }
  } catch (err) { msg(err.message, true); }
}, true);
api('/customer/me').then(async d => { cust = d.customer; await loadSaved(); render(); }).catch(() => {});
})();
