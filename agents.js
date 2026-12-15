// BARIPLUS v5 — registration with account type (Customer / Agent), customer dashboard, agent applications
(() => {
let pending = 0;
const money = v => '৳ ' + Number(v || 0).toLocaleString();
const pageName = () => decodeURIComponent(location.hash.slice(1) || (me ? 'Dashboard' : 'Home'));
const post = (u, b) => api(u, { method: 'POST', body: JSON.stringify(b || {}) });
const f = (n, l, t = 'text', extra = '') => `<label>${l}<input name="${n}" type="${t}" ${extra}></label>`;
const css = document.createElement('style');
css.textContent = `.rg-wrap{max-width:720px;margin:0 auto}.rg-types{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 20px}.rg-type{border:2px solid #d7e0ec;border-radius:16px;padding:16px;cursor:pointer;background:#fff;display:block}.rg-type input{position:absolute;opacity:0;pointer-events:none}.rg-type b{display:block;font-size:1.05rem;margin:4px 0}.rg-type span{color:#52627a;font-size:.87rem;line-height:1.45;text-transform:none!important;font-weight:400!important;display:block}.rg-type b{text-transform:none!important}.rg-type.on{border-color:#1b65b4;background:#eef5fd;box-shadow:0 0 0 3px rgba(27,101,180,.12)}.rg-agent{border-top:1px dashed #cdd8e6;margin-top:6px;padding-top:12px}@media(max-width:560px){.rg-types{grid-template-columns:1fr}}`;
document.head.append(css);

// ---- nav: customer dashboard + admin applications badge
const prevNav = renderNav;
renderNav = function () {
  prevNav();
  const cur = pageName();
  if (!me && window.__cust) nav.querySelector('[data-nav="Home"]')?.insertAdjacentHTML('afterend', `<button data-nav="My Dashboard" class="${cur === 'My Dashboard' ? 'selected' : ''}">My Dashboard</button>`);
  if (me && me.role === 'Admin') nav.querySelector('[data-nav="Leads"]')?.insertAdjacentHTML('beforebegin', `<button data-nav="Agent Applications" class="${cur === 'Agent Applications' ? 'selected' : ''}">Agent Applications${pending ? `<span class="badge">${pending}</span>` : ''}</button>`);
};

// ---- pages
const registerPage = () => `<div class="rg-wrap"><h1>Create your account</h1><p class="page-intro">Choose how you will use BARIPLUS. Customer and agent accounts have separate dashboards and permissions.</p>
<form id="signup" class="form panel"><div class="rg-types"><label class="rg-type on" data-type="customer"><input type="radio" name="type" value="customer" checked><div style="font-size:1.6rem">🏡</div><b>Customer</b><span>Browse, save, book viewings, buy or rent online and track your payments.</span></label><label class="rg-type" data-type="agent"><input type="radio" name="type" value="agent"><div style="font-size:1.6rem">💼</div><b>Agent</b><span>Manage listings, leads, viewings and leases for your clients.</span></label></div>
${f('name', 'Full name', 'text', 'required')}${f('email', 'Email', 'email', 'required')}${f('phone', 'Phone', 'text', 'required')}${f('password', 'Password (8+ characters)', 'password', 'required minlength="8"')}
<div class="rg-agent" id="rg-agent" hidden><h3 style="margin:0 0 8px">Agent details</h3>${f('experience_years', 'Years of experience', 'number', 'min="0" max="60" value="0"')}${f('areas', 'Areas you cover (e.g. Gulshan, Banani)')}${f('license_no', 'Licence / registration no. (if any)')}${f('nid', 'National ID')}<label>About you<textarea name="about" maxlength="2000" placeholder="Tell us about your experience"></textarea></label><p class="small muted" id="rg-note">Agent accounts are reviewed by our team before access is granted. You can sign in once approved.</p></div>
<button id="rg-submit">Create customer account</button><p class="small muted">Already registered? <a href="#Login">Sign in</a></p></form></div>`;

const pages = {
async 'My Dashboard'() {
  if (!window.__cust) return go('Login');
  const c = window.__cust, [o, fav, n] = await Promise.all([api('/my/orders'), api('/favorites'), api('/customer/notices')]);
  const live = o.items.filter(x => x.status !== 'Cancelled'), paid = live.reduce((a, x) => a + x.paid_amount, 0), due = live.reduce((a, x) => a + Math.max(0, x.total_price - x.paid_amount), 0), awaiting = o.items.flatMap(x => x.payments).filter(p => p.status === 'Submitted').length;
  app.innerHTML = `<span class="eyebrow">Customer dashboard</span><h1>Welcome, ${esc(c.name.split(' ')[0])}</h1>
  <div class="stats"><div class="card stat">Active orders<strong>${live.filter(x => x.status !== 'Paid').length}</strong></div><div class="card stat">Total paid<strong>${money(paid)}</strong></div><div class="card stat">Balance due<strong>${money(due)}</strong></div><div class="card stat">Saved properties<strong>${fav.ids.length}</strong></div><div class="card stat">Payments in review<strong>${awaiting}</strong></div></div>
  <div class="row" style="margin:18px 0"><button data-ag="go:Properties">Browse properties</button><button class="secondary" data-ag="go:My Orders">My orders</button><button class="secondary" data-ag="go:Saved">Saved</button><button class="secondary" data-ag="go:My Account">My account</button></div>
  <div class="cols"><section class="panel"><h2 style="margin-top:0">Recent orders</h2>${o.items.slice(0, 4).map(x => `<p><b>${esc(x.title)}</b> <span class="pill ${x.status.replace(/ /g, '')}">${esc(x.status)}</span></p><div class="bar" style="margin:4px 0"><i style="width:${Math.min(100, x.paid_amount / x.total_price * 100)}%"></i></div><p class="small">${money(x.paid_amount)} of ${money(x.total_price)}</p>`).join('') || '<p class="muted">No orders yet. Open a property and choose “Buy / Reserve”.</p>'}</section>
  <section class="panel"><h2 style="margin-top:0">Updates</h2>${n.items.slice(0, 6).map(x => `<p class="small"><b>${esc(x.title)}</b><br>${esc(x.body)}</p>`).join('') || '<p class="muted">Nothing new.</p>'}</section></div>`;
},
async 'Agent Applications'() {
  if (!me || me.role !== 'Admin') return go('Dashboard');
  const d = await api('/agent-applications'); pending = d.pending; renderNav();
  app.innerHTML = `<h1>Agent Applications</h1><p class="page-intro">People who registered as agents. They cannot sign in until you approve them. (Turn on auto-approval in Automation if you prefer.)</p>${d.items.map(a => `<article class="panel"><div class="row"><h3 style="margin:0">${esc(a.name)}</h3><span class="pill ${a.status}">${a.status}</span></div><p class="small">${esc(a.email)} · ${esc(a.phone)} · ${a.experience_years} yr experience${a.license_no ? ' · Licence ' + esc(a.license_no) : ''}${a.nid ? ' · NID ' + esc(a.nid) : ''}<br>Areas: ${esc(a.areas || '—')}<br>${esc(a.about)}</p>${a.status === 'Pending' ? `<div class="row"><button data-ag="approve:${a.application_id}">Approve</button><button class="danger" data-ag="reject:${a.application_id}">Reject</button></div>` : a.note ? `<p class="small">Reason: ${esc(a.note)}</p>` : ''}</article>`).join('') || '<p>No applications yet.</p>'}`;
}};

const prev = render;
render = async function () {
  const page = pageName();
  if (!me && page === 'Register' && !window.__cust) { renderNav(); app.classList.remove('auth-page'); app.innerHTML = registerPage(); return; }
  if (pages[page] && ((page === 'My Dashboard' && !me) || (page === 'Agent Applications' && me))) {
    renderNav(); app.innerHTML = notice + '<p class="muted">Loading…</p>'; notice = '';
    try { await pages[page](); } catch (e) { app.innerHTML = `<div class="notice error">${esc(e.message)}</div>`; } return;
  }
  await prev();
  if (me && me.role === 'Admin') api('/agent-applications').then(d => { if (d.pending !== pending) { pending = d.pending; renderNav(); } }).catch(() => {});
};
window.removeEventListener('popstate', window.__bpRender2); window.removeEventListener('hashchange', window.__bpRender2);
window.addEventListener('popstate', render); window.addEventListener('hashchange', render);

// ---- events
document.addEventListener('change', e => {
  if (e.target.name !== 'type' || !e.target.closest('#signup')) return;
  const agent = e.target.value === 'agent';
  document.querySelectorAll('.rg-type').forEach(l => l.classList.toggle('on', l.dataset.type === e.target.value));
  document.querySelector('#rg-agent').hidden = !agent;
  document.querySelector('#rg-submit').textContent = agent ? 'Submit agent application' : 'Create customer account';
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ag]'); if (!b) return; const [a, x] = b.dataset.ag.split(':');
  try {
    if (a === 'go') return go(x);
    if (a === 'approve') { await post(`/agent-applications/${x}/approve`); return msg('Agent approved. They can sign in now.'); }
    if (a === 'reject') { const note = prompt('Reason for rejection (shown to the applicant):'); if (!note) return; await post(`/agent-applications/${x}/reject`, { note }); return msg('Application rejected.'); }
  } catch (err) { msg(err.message, true); }
});
document.addEventListener('submit', async e => {
  const form = e.target; if (form.id !== 'signup') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const d = Object.fromEntries(new FormData(form));
  try {
    if (d.type === 'agent') {
      const r = await post('/agent-applications', d);
      if (r.approved) { const l = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: d.email, password: d.password }) }); me = l.user; return go('Dashboard'); }
      app.innerHTML = `<div class="rg-wrap panel"><h1>Application received</h1><p>Thank you, ${esc(d.name)}. Our team will review your agent application. You will be able to sign in at <b>Login</b> with <b>${esc(d.email)}</b> once it is approved. If you try to sign in before then, we will show you the status.</p><button data-ag="go:Home">Back to home</button></div>`; return;
    }
    const r = await post('/customer/register', d); window.__setCust?.(r.customer); return go('My Dashboard');
  } catch (err) { msg(err.message, true); }
}, true);

// used by the login screen: explain why an agent cannot sign in yet
window.__agentStatus = async data => { try { const r = await post('/agent-applications/status', { email: data.email, password: data.password }); if (r.status === 'Pending') return 'Your agent application is still awaiting admin approval.'; if (r.status === 'Rejected') return 'Your agent application was not approved' + (r.note ? ': ' + r.note : '.'); } catch {} return null; };
})();
