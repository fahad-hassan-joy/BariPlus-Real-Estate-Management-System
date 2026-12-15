// BARIPLUS v2 — CRM, viewings, leases/rent, notifications, reports, automation centre
(() => {
const NEW = ['Leads', 'Viewings', 'Leases & Rent', 'Notifications', 'Automation'];
let unread = 0;
const money = v => '৳ ' + Number(v || 0).toLocaleString();
const pageName = () => decodeURIComponent(location.hash.slice(1) || (me ? 'Dashboard' : 'Home'));
const opt = (list, sel) => list.map(x => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
const bar = (rows, key = 'n') => { const max = Math.max(1, ...rows.map(r => r[key])); return rows.map(r => `<div class="bar-row"><span>${esc(r.label ?? r.title)}</span><div class="bar"><i style="width:${Math.max(3, r[key] / max * 100)}%"></i></div><b>${r[key]}</b></div>`).join('') || '<p class="muted">No data yet.</p>'; };

const style = document.createElement('style');
style.textContent = `.bar-row{display:grid;grid-template-columns:130px 1fr 40px;gap:10px;align-items:center;margin:8px 0;font-size:.88rem}.bar{background:#e8eef6;border-radius:99px;height:10px;overflow:hidden}.bar i{display:block;height:100%;background:#1b65b4;border-radius:99px}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}.pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:.72rem;font-weight:750;background:#eef3fa;color:#1d4d85}.pill.Won,.pill.Paid,.pill.Completed,.pill.Confirmed,.pill.Active{background:#e5f5ec;color:#1d714b}.pill.Lost,.pill.Overdue,.pill.Cancelled,.pill.Terminated{background:#fdecee;color:#ab3849}.pill.Negotiation,.pill.Viewing,.pill.Requested,.pill.Pending{background:#fff4de;color:#8a6516}.badge{background:#e0475b;color:#fff;border-radius:99px;padding:1px 7px;font-size:.7rem;margin-left:6px}.unread{border-left:4px solid #1b65b4}.inline{display:flex;gap:8px;flex-wrap:wrap;align-items:end}.inline label{flex:1;min-width:130px}.small{font-size:.8rem}.mini select,.mini input{min-height:36px;padding:6px}details>summary{cursor:pointer;font-weight:700;margin:10px 0}.switch{display:flex;gap:10px;align-items:center}.switch input{width:auto;min-height:0}`;
document.head.append(style);

// ----- navigation (role-aware, with notification badge)
renderNav = function () {
  const links = me ? (me.role === 'Admin'
    ? ['Dashboard', 'Users', 'Property Listings', 'Leads', 'Viewings', 'Leases & Rent', 'Messages', 'Enquiries', 'Website Content', 'Tasks', 'Automation', 'Notifications', 'My Profile', 'Logout']
    : ['Dashboard', 'My Listings', 'Add Listing', 'Leads', 'Viewings', 'Leases & Rent', 'Messages', 'Notifications', 'My Profile', 'Logout'])
    : ['Home', 'Properties', 'About Us', 'Services', 'Contact', 'Login', 'Register'];
  document.body.classList.toggle('panel-mode', !!me);
  const cur = pageName();
  nav.innerHTML = '<strong>BARIPLUS</strong>' + links.map(l => `<button data-nav="${l}" class="${cur === l ? 'selected' : ''}" ${cur === l ? 'aria-current="page"' : ''}>${l}${l === 'Notifications' && unread ? `<span class="badge">${unread}</span>` : ''}</button>`).join('');
};
async function pollBell() { if (!me) return; try { const d = await api('/notifications'); if (d.unread !== unread) { window.__bpUnread = unread = d.unread; renderNav(); } } catch {} }
setInterval(pollBell, 45000);

// ----- page renderers
const pages = {
async Leads() {
  const [d, ag, ls] = await Promise.all([api('/leads'), me.role === 'Admin' ? api('/users') : { items: [] }, api('/listings/mine')]);
  const agents = ag.items.filter(u => u.role === 'Agent' && u.status === 'Active');
  const f = window.__leadFilter || 'All';
  const rows = d.items.filter(l => f === 'All' || l.stage === f);
  app.innerHTML = `<h1>Leads</h1><p class="page-intro">Every enquiry and viewing request becomes a lead and is auto-assigned to the least-busy agent, with a follow-up task created for you.</p>
  <div class="tabs">${['All', ...d.stages].map(s => `<button class="secondary ${s === f ? 'selected' : ''}" data-fx="lead-filter:${s}">${s}${s === 'All' ? ` (${d.items.length})` : ` (${d.items.filter(l => l.stage === s).length})`}</button>`).join('')}</div>
  <details class="panel"><summary>+ Add lead manually</summary><form id="fx-lead" class="form two"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Phone<input name="phone"></label><label>Property<select name="listing_id"><option value="">None</option>${ls.items.map(x => `<option value="${x.listing_id}">${esc(x.title)}</option>`).join('')}</select></label><label class="wide">Notes<textarea name="notes"></textarea></label><button class="wide">Add lead</button></form></details>
  <div class="grid">${rows.map(l => `<article class="card mini"><div class="row"><b>${esc(l.name)}</b><span class="pill ${l.stage}">${l.stage}</span></div><p class="small">${esc(l.email)}${l.phone ? ' · ' + esc(l.phone) : ''}<br>${esc(l.source)}${l.listing_title ? ' · ' + esc(l.listing_title) : ''}<br>Agent: ${esc(l.agent_name || 'Unassigned')}</p>
  <label>Stage<select data-fx-lead="${l.lead_id}" data-field="stage">${opt(d.stages, l.stage)}</select></label>
  <label>Next follow-up<input type="date" data-fx-lead="${l.lead_id}" data-field="next_follow_up" value="${esc(l.next_follow_up || '')}"></label>
  ${me.role === 'Admin' ? `<label>Agent<select data-fx-lead="${l.lead_id}" data-field="assigned_agent_id"><option value="">Unassigned</option>${agents.map(a => `<option value="${a.user_id}" ${a.user_id === l.assigned_agent_id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>` : ''}
  <label>Notes<textarea data-fx-lead="${l.lead_id}" data-field="notes">${esc(l.notes)}</textarea></label></article>`).join('') || '<p>No leads here.</p>'}</div>`;
},
async Viewings() {
  const d = await api('/viewings');
  app.innerHTML = `<h1>Viewings</h1><div class="table-wrap"><table class="table"><tr><th>When</th><th>Property</th><th>Visitor</th><th>Status</th><th>Action</th></tr>${d.items.map(v => `<tr><td>${esc(v.scheduled_at.replace('T', ' '))}</td><td>${esc(v.title)}</td><td>${esc(v.visitor_name)}<br><small>${esc(v.visitor_email)} ${esc(v.visitor_phone || '')}</small></td><td><span class="pill ${v.status}">${v.status}</span></td><td>${['Confirmed', 'Completed', 'Cancelled'].filter(s => s !== v.status).map(s => `<button class="secondary" data-fx="viewing:${v.viewing_id}:${s}">${s}</button>`).join(' ')}</td></tr>`).join('') || '<tr><td colspan="5">No viewings yet.</td></tr>'}</table></div>`;
},
async 'Leases & Rent'() {
  const [d, ls] = await Promise.all([api('/leases'), api('/listings/mine')]);
  const rentals = ls.items.filter(x => x.listing_type === 'Rent');
  app.innerHTML = `<h1>Leases &amp; Rent</h1><p class="page-intro">Monthly invoices are generated automatically, overdue rent is flagged, reminders and renewal alerts are created for you.</p>
  <details class="panel"><summary>+ New lease</summary>${rentals.length ? `<form id="fx-lease" class="form two"><label>Rental property<select name="listing_id">${rentals.map(x => `<option value="${x.listing_id}">${esc(x.title)} (${money(x.price)})</option>`).join('')}</select></label><label>Tenant name<input name="tenant_name" required></label><label>Tenant email<input name="tenant_email" type="email"></label><label>Tenant phone<input name="tenant_phone"></label><label>Monthly rent<input name="monthly_rent" type="number" min="0" required></label><label>Deposit<input name="deposit" type="number" min="0" value="0"></label><label>Start date<input name="start_date" type="date" required></label><label>End date<input name="end_date" type="date" required></label><label>Due day (1-28)<input name="due_day" type="number" min="1" max="28" value="5"></label><button class="wide">Create lease</button></form>` : '<p>Create a listing with type “Rent” first.</p>'}</details>
  ${d.items.map(le => `<article class="panel"><div class="row"><h3 style="margin:0">${esc(le.tenant_name)} · ${esc(le.title)}</h3><span class="pill ${le.status}">${le.status}</span></div><p>${money(le.monthly_rent)}/month · due day ${le.due_day} · ${esc(le.start_date)} → ${esc(le.end_date)} · collected ${money(le.collected)}${le.overdue ? ` · <b style="color:#ab3849">${le.overdue} overdue</b>` : ''}</p><div class="row"><button class="secondary" data-fx="payments:${le.lease_id}">Payments</button>${le.status === 'Active' ? `<button class="danger" data-fx="lease-end:${le.lease_id}">Terminate</button>` : ''}</div><div id="pay-${le.lease_id}"></div></article>`).join('') || '<p>No leases yet.</p>'}`;
},
async Notifications() {
  const d = await api('/notifications'); window.__bpUnread = unread = d.unread;
  app.innerHTML = `<h1>Notifications</h1><div class="row"><button class="secondary" data-fx="read-all">Mark all as read</button></div><div style="margin-top:16px">${d.items.map(n => `<article class="card ${n.read_at ? '' : 'unread'}" style="margin-bottom:10px"><b>${esc(n.title)}</b><p class="small">${esc(n.body)} · ${esc(n.created_at)}</p>${n.link ? `<button class="secondary" data-fx="notif:${n.notification_id}:${encodeURIComponent(n.link)}">Open</button>` : ''}</article>`).join('') || '<p>You are all caught up.</p>'}</div>`;
  renderNav();
},
async Automation() {
  if (me.role !== 'Admin') return go('Dashboard');
  const d = await api('/automation'), s = d.settings;
  const sw = (k, label) => `<label class="switch"><input type="checkbox" data-fx-setting="${k}" ${s[k] === '1' ? 'checked' : ''}> ${label}</label>`;
  const num = (k, label) => `<label>${label}<input type="number" min="1" max="365" data-fx-setting="${k}" value="${esc(s[k])}"></label>`;
  app.innerHTML = `<h1>Automation Centre</h1><p class="page-intro">Background jobs run at launch and every 6 hours while BARIPLUS is open. All jobs are safe to re-run.</p>
  <div class="cols"><section class="panel"><h2 style="margin-top:0">Settings</h2><div class="form">${sw('auto_assign', 'Auto-assign agents to new leads and unassigned listings')}${sw('auto_approve_agents', 'Approve agent registrations automatically (off = admin reviews each one)')}${sw('auto_backup', 'Daily automatic database backup')}${num('backup_keep', 'Backups to keep')}${num('followup_days', 'Lead follow-up after (days)')}${num('rent_reminder_days', 'Rent reminder before due (days)')}${num('lease_alert_days', 'Lease expiry alert (days)')}${num('stale_days', 'Flag listings untouched for (days)')}</div></section>
  <section class="panel"><h2 style="margin-top:0">Reports (PDF)</h2><div class="row">${['listings', 'leads', 'payments', 'enquiries', 'activity'].map(n => `<a href="/api/export/${n}"><button class="secondary" type="button">${n}</button></a>`).join('')}</div><p class="small muted">Backups are saved in backend/data/backups/.</p></section></div>
  <div class="row" style="margin:20px 0"><h2 style="margin:0">Jobs</h2><button data-fx="job:">Run all now</button></div>
  <div class="table-wrap"><table class="table"><tr><th>Job</th><th>Last run</th><th>Result</th><th></th></tr>${d.jobNames.map(j => { const r = d.jobs.find(x => x.job === j) || {}; return `<tr><td>${esc(j)}</td><td>${esc(r.last_run || 'never')}</td><td>${esc(r.last_result || '')}</td><td><button class="secondary" data-fx="job:${j}">Run</button></td></tr>`; }).join('')}</table></div>
  <h2>Recent activity</h2><div class="table-wrap"><table class="table"><tr><th>Time</th><th>User</th><th>Action</th><th>Detail</th></tr>${d.activity.map(a => `<tr><td>${esc(a.created_at)}</td><td>${esc(a.user_name || 'system')}</td><td>${esc(a.action)}</td><td>${esc(a.detail)}</td></tr>`).join('') || '<tr><td colspan="4">Nothing yet.</td></tr>'}</table></div>`;
}};

// ----- wrap main render
const prev = render;
render = async function () {
  const page = pageName();
  if (me && pages[page]) {
    renderNav(); app.innerHTML = notice + '<p class="muted">Loading…</p>'; notice = '';
    try { await pages[page](); } catch (e) { app.innerHTML = `<div class="notice error">${esc(e.message)}</div>`; }
    app.insertAdjacentHTML('afterbegin', `<span class="eyebrow">${esc(me.role)} workspace</span>`); return;
  }
  await prev();
  if (me) pollBell();
  try {
    if (me && page === 'Dashboard') {
      const r = await api('/reports/summary');
      app.insertAdjacentHTML('beforeend', `<div class="stats" style="margin-top:16px"><div class="card stat">Lead conversion<strong>${r.conversion}%</strong></div><div class="card stat">Total leads<strong>${r.totalLeads}</strong></div><div class="card stat">Rent collected<strong>${money(r.rent.collected)}</strong></div><div class="card stat">Rent overdue<strong style="color:#ab3849">${money(r.rent.overdue)}</strong></div><div class="card stat">Upcoming viewings<strong>${r.upcomingViewings}</strong></div><div class="card stat">Active leases<strong>${r.activeLeases}</strong></div></div>
      <div class="cols" style="margin-top:20px"><section class="panel"><h3>Leads by stage</h3>${bar(r.leadsByStage)}</section><section class="panel"><h3>Leads per month</h3>${bar(r.leadsPerMonth)}</section><section class="panel"><h3>Listings by category</h3>${bar(r.listingsByCategory)}</section><section class="panel"><h3>Most viewed properties</h3>${bar(r.topListings.map(x => ({ label: x.title, n: x.views })))}</section></div>
      ${r.agentPerformance.length ? `<h2>Agent performance</h2><div class="table-wrap"><table class="table"><tr><th>Agent</th><th>Listings</th><th>Leads</th><th>Won</th></tr>${r.agentPerformance.map(a => `<tr><td>${esc(a.label)}</td><td>${a.listings}</td><td>${a.leads}</td><td>${a.won}</td></tr>`).join('')}</table></div>` : ''}`);
    }
    if (!me && page.startsWith('detail:')) {
      const id = page.split(':')[1], inp = (n, l, t = 'text', req = true) => `<label>${l}<input name="${n}" type="${t}" ${req ? 'required' : ''}></label>`;
      app.insertAdjacentHTML('beforeend', `<div class="cols"><section class="panel"><h2 style="margin-top:0">Ask about this property</h2><form id="fx-enquire" data-id="${id}" class="form">${inp('name', 'Your name')}${inp('email', 'Email', 'email')}${inp('phone', 'Phone', 'text', false)}<label>Message<textarea name="message" required></textarea></label><button>Send enquiry</button></form></section><section class="panel"><h2 style="margin-top:0">Book a viewing</h2><form id="fx-viewing" data-id="${id}" class="form">${inp('name', 'Your name')}${inp('email', 'Email', 'email')}${inp('phone', 'Phone', 'text', false)}${inp('scheduled_at', 'Preferred date &amp; time', 'datetime-local')}<button>Request viewing</button></form></section></div>`);
    }
  } catch {}
};
window.removeEventListener('popstate', initialRender); window.removeEventListener('hashchange', initialRender);
window.addEventListener('popstate', render); window.addEventListener('hashchange', render); window.__bpRender = render;

// ----- events
const done = (t, bad) => msg(t, bad);
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-fx]'); if (!b) return;
  const [a, x, y] = b.dataset.fx.split(':');
  try {
    if (a === 'lead-filter') { window.__leadFilter = x; return render(); }
    if (a === 'viewing') { await api('/viewings/' + x, { method: 'PATCH', body: JSON.stringify({ status: y }) }); return done('Viewing updated.'); }
    if (a === 'lease-end') { if (!confirm('Terminate this lease? The property will be republished.')) return; await api('/leases/' + x, { method: 'PATCH', body: JSON.stringify({ status: 'Terminated' }) }); return done('Lease terminated.'); }
    if (a === 'payments') { const d = await api(`/leases/${x}/payments`); document.querySelector('#pay-' + x).innerHTML = `<div class="table-wrap"><table class="table"><tr><th>Period</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr>${d.items.map(p => `<tr><td>${esc(p.period)}</td><td>${money(p.amount)}</td><td>${esc(p.due_date)}</td><td><span class="pill ${p.status}">${p.status}</span></td><td>${p.status !== 'Paid' ? `<button class="secondary" data-fx="pay:${p.payment_id}:${x}">Mark paid</button>` : esc((p.paid_at || '').slice(0, 10))}</td></tr>`).join('') || '<tr><td colspan="5">No invoices yet.</td></tr>'}</table></div>`; return; }
    if (a === 'pay') { await api(`/payments/${x}/pay`, { method: 'POST', body: JSON.stringify({}) }); const open = document.querySelector('#pay-' + y); open.previousElementSibling?.querySelector('[data-fx^="payments"]')?.click(); return; }
    if (a === 'read-all') { await api('/notifications/read-all', { method: 'POST', body: '{}' }); window.__bpUnread = unread = 0; return render(); }
    if (a === 'notif') { await api(`/notifications/${x}/read`, { method: 'POST', body: '{}' }); window.__bpUnread = unread = Math.max(0, unread - 1); return go(decodeURIComponent(y)); }
    if (a === 'job') { const r = await api('/automation/run', { method: 'POST', body: JSON.stringify({ job: x || undefined }) }); return done('Done: ' + Object.entries(r.result).map(([k, v]) => `${k}: ${v}`).join(' · ')); }
  } catch (err) { done(err.message, true); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  try {
    if (t.dataset.fxLead) { await api('/leads/' + t.dataset.fxLead, { method: 'PATCH', body: JSON.stringify({ [t.dataset.field]: t.value }) }); if (t.dataset.field === 'stage' || t.dataset.field === 'assigned_agent_id') done('Lead updated.'); }
    if (t.dataset.fxSetting) { await api('/automation/settings', { method: 'PATCH', body: JSON.stringify({ [t.dataset.fxSetting]: t.type === 'checkbox' ? (t.checked ? '1' : '0') : t.value }) }); done('Setting saved.'); }
  } catch (err) { done(err.message, true); }
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!f.id?.startsWith('fx-')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const data = Object.fromEntries(new FormData(f));
  try {
    if (f.id === 'fx-lead') { await api('/leads', { method: 'POST', body: JSON.stringify(data) }); return done('Lead added.'); }
    if (f.id === 'fx-lease') { await api('/leases', { method: 'POST', body: JSON.stringify(data) }); return done('Lease created. Invoices were generated automatically.'); }
    if (f.id === 'fx-enquire') { await api(`/listings/${f.dataset.id}/enquire`, { method: 'POST', body: JSON.stringify(data) }); f.reset(); return done('Thanks! An agent will contact you shortly.'); }
    if (f.id === 'fx-viewing') { await api('/viewings', { method: 'POST', body: JSON.stringify({ ...data, listing_id: f.dataset.id }) }); f.reset(); return done('Viewing requested. We will confirm soon.'); }
  } catch (err) { done(err.message, true); }
}, true);
})();
