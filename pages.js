// BARIPLUS v4 — rich About Us and Services pages (live data + Bangladesh buyer's guide)
(() => {
const css = document.createElement('style');
css.textContent = `
.ab-hero{padding:56px 32px;border-radius:24px;background:linear-gradient(135deg,#132c52,#1b65b4);color:#fff;margin-bottom:28px}.ab-hero h1{color:#fff;font-size:clamp(2rem,5vw,3.2rem);margin:6px 0 12px}.ab-hero p,.ab-cta p{color:#fff!important}.ab-hero p{max-width:720px;font-size:1.08rem;line-height:1.65;opacity:.95}.ab-eyebrow{letter-spacing:.14em;text-transform:uppercase;font-size:.75rem;font-weight:750;opacity:.8}
.ab-cta-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.ab-hero .secondary{background:#fff;color:#132c52}
.ab-sec{margin:44px 0}.ab-sec>h2{font-size:1.7rem;margin:0 0 6px}.ab-sub{color:#5b6b82;margin:0 0 20px;max-width:760px;line-height:1.6}
.ab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.ab-card{background:#fff;border:1px solid #dde5f0;border-radius:18px;padding:22px;box-shadow:0 6px 18px rgba(19,44,82,.05)}.ab-card h3{margin:10px 0 6px;font-size:1.05rem}.ab-card p{margin:0;color:#52627a;line-height:1.55;font-size:.94rem}.ab-ico{font-size:1.7rem;width:48px;height:48px;border-radius:14px;background:#eaf2fc;display:grid;place-items:center}
.ab-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}.ab-stat{background:#f4f8fd;border-radius:18px;padding:22px;text-align:center}.ab-stat b{display:block;font-size:2.1rem;color:#1b65b4}.ab-stat span{color:#52627a;font-size:.88rem}
.ab-steps{counter-reset:s;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}.ab-step{position:relative;background:#fff;border:1px solid #dde5f0;border-radius:18px;padding:22px 20px 20px}.ab-step:before{counter-increment:s;content:counter(s);position:absolute;top:-14px;left:18px;width:30px;height:30px;border-radius:50%;background:#1b65b4;color:#fff;display:grid;place-items:center;font-weight:700}.ab-step h3{margin:6px 0}.ab-step p{margin:0;color:#52627a;font-size:.92rem;line-height:1.5}
.ab-chips{display:flex;flex-wrap:wrap;gap:10px}.ab-chip{padding:9px 16px;border-radius:99px;background:#eef3fa;color:#1d4d85;font-weight:650;font-size:.9rem}.ab-chip small{opacity:.7;margin-left:6px}
.ab-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:22px}.ab-list{list-style:none;margin:0;padding:0}.ab-list li{padding:10px 0 10px 30px;position:relative;border-bottom:1px solid #edf1f7;line-height:1.5;color:#33435a}.ab-list li:before{content:"✓";position:absolute;left:0;color:#1d714b;font-weight:800}
.ab-faq details{background:#fff;border:1px solid #dde5f0;border-radius:14px;padding:4px 18px;margin-bottom:10px}.ab-faq summary{padding:12px 0;font-weight:700;cursor:pointer}.ab-faq details p{margin:0 0 14px;color:#52627a;line-height:1.6}
.ab-note{background:#fff8e6;border:1px solid #f0dca0;border-radius:14px;padding:14px 18px;color:#6b5516;font-size:.9rem;line-height:1.55}
.ab-band{background:#f4f8fd;border-radius:24px;padding:34px 28px}.ab-team{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}.ab-person{text-align:center;background:#fff;border:1px solid #dde5f0;border-radius:18px;padding:20px}.ab-avatar{width:60px;height:60px;border-radius:50%;margin:0 auto 10px;display:grid;place-items:center;background:#1b65b4;color:#fff;font-weight:750;font-size:1.2rem}
.ab-cta{background:linear-gradient(135deg,#1b65b4,#132c52);color:#fff;border-radius:24px;padding:36px 28px;text-align:center}.ab-cta h2{color:#fff;margin:0 0 8px}.ab-cta p{opacity:.9;margin:0 0 18px}.ab-cta .secondary{background:#fff;color:#132c52}
.ab-cms{border-left:4px solid #1b65b4}`;
document.head.append(css);

const pageName = () => decodeURIComponent(location.hash.slice(1) || 'Home');
const sec = (title, sub, body, extra = '') => `<section class="ab-sec ${extra}"><h2>${title}</h2>${sub ? `<p class="ab-sub">${sub}</p>` : ''}${body}</section>`;
const cards = list => `<div class="ab-grid">${list.map(([i, t, d]) => `<article class="ab-card"><div class="ab-ico">${i}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>`;
const steps = list => `<div class="ab-steps">${list.map(([t, d]) => `<article class="ab-step"><h3>${t}</h3><p>${d}</p></article>`).join('')}</div>`;
const faq = list => `<div class="ab-faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const ticks = list => `<ul class="ab-list">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
const cta = (t, d, who) => `<section class="ab-sec ab-cta"><h2>${t}</h2><p>${d}</p><div class="ab-cta-row" style="justify-content:center"><button data-ab="go:Properties">Browse properties</button><button class="secondary" data-ab="go:Contact">Talk to our team</button>${who ? '' : '<button class="secondary" data-ab="go:Register">Create an account</button>'}</div></section>`;
const cmsBlocks = (items, page) => items.filter(x => x.section === page).slice(1).map(x => `<section class="ab-sec"><div class="ab-card ab-cms"><h3 style="margin-top:0">${esc(x.title)}</h3><p>${esc(x.body)}</p></div></section>`).join('');

async function aboutPage() {
  const [cms, o] = await Promise.all([api('/content'), api('/site/overview')]);
  const lead = cms.items.find(x => x.section === 'About Us') || { title: 'Local insight. Better possibilities.', body: '' };
  const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return `<div class="ab-hero"><span class="ab-eyebrow">About BARIPLUS</span><h1>${esc(lead.title)}</h1><p>${esc(lead.body)}</p><div class="ab-cta-row"><button class="secondary" data-ab="go:Properties">Explore properties</button><button class="secondary" data-ab="go:Services">What we offer</button></div></div>
  ${sec('Who we are', 'BARIPLUS is a property platform built for Bangladesh. We put buyers, tenants, owners and local agents in one place, so finding a place, visiting it, reserving it and paying for it all happens in a clear, trackable way.', cards([
    ['🎯', 'Our mission', 'Make property decisions in Bangladesh clearer, safer and less stressful by combining honest listings with real local guidance.'],
    ['🔭', 'Our vision', 'A market where every buyer and tenant can see the facts, know who they are dealing with and keep a record of every payment.'],
    ['🤝', 'Our promise', 'No hidden steps. You always know the status of your enquiry, viewing, order and payment, and who is responsible for the next move.']]))}
  ${sec('BARIPLUS in numbers', 'Live figures from our platform, updated automatically.', `<div class="ab-stats">${[[o.listings, 'Live properties'], [o.forSale, 'For sale'], [o.forRent, 'For rent'], [o.cities.length, 'Cities &amp; areas'], [o.agents, 'Local agents'], [o.customers, 'Registered customers'], [o.placed, 'Properties placed']].filter(x => x[0] > 0).map(x => `<div class="ab-stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`)}
  ${sec('What we stand for', '', cards([
    ['🔍', 'Clarity first', 'Prices, locations, sizes and property types are shown plainly so you can compare without guessing.'],
    ['🏙️', 'Local knowledge', 'Every enquiry is routed to an agent who works in the area, not to a call centre.'],
    ['🧾', 'Accountability', 'Payments are checked by our team before they count, and every verified payment gets a numbered receipt.'],
    ['🔐', 'Privacy &amp; security', 'Accounts are password-protected with secure sessions, and your details are shared only with the team handling your request.'],
    ['⚖️', 'Fair process', 'A property is reserved for one buyer at a time, so two people can never pay for the same home.'],
    ['⏱️', 'Respect for your time', 'Reminders, follow-ups and status updates are automatic, so nothing waits on someone remembering.']]), 'ab-band')}
  ${sec('How it works', 'From first search to keys in hand.', steps([['Discover', 'Search by city, category, type and price. Save the ones you like.'], ['Connect', 'Send an enquiry. The least-busy local agent is assigned and follows up within days.'], ['Visit', 'Request a viewing time online. You get a reminder and the agent confirms.'], ['Reserve &amp; pay', 'Place an order, pay by bank transfer or mobile banking, and submit the reference.'], ['Verify &amp; complete', 'Our team verifies payments, issues receipts and guides the handover or lease.']]))}
  ${o.cities.length ? sec('Where we work', 'Areas with live properties right now.', `<div class="ab-chips">${o.cities.map(c => `<span class="ab-chip">${esc(c.label)}<small>${c.n}</small></span>`).join('')}</div>${o.categories.length ? `<p class="ab-sub" style="margin-top:18px">We list: ${o.categories.map(c => `${esc(c.label)} (${c.n})`).join(' · ')}</p>` : ''}`) : ''}
  ${sec('Safe by design', 'Property is likely the biggest purchase you will make. We built the platform around protecting it.', `<div class="ab-two">${ticks(['Every payment is manually verified by staff before it is counted', 'Numbered receipts for each verified payment, printable at any time', 'A property is reserved automatically once a payment is verified', 'Customer and staff accounts are separate, with protected sessions'])}${ticks(['Slip images are checked and visible only to you and the responsible team', 'Unpaid orders expire automatically, so listings are never held forever', 'Daily automatic database backups', 'Activity is logged for accountability'])}</div>`)}
  ${o.team.length ? sec('Meet our agents', 'The people who will answer your questions and show you around.', `<div class="ab-team">${o.team.map(t => `<div class="ab-person"><div class="ab-avatar">${esc(initials(t.name))}</div><b>${esc(t.name)}</b><br><small class="muted">${t.listings} active listing${t.listings === 1 ? '' : 's'}</small></div>`).join('')}</div>`) : ''}
  ${cmsBlocks(cms.items, 'About Us')}
  ${sec('Frequently asked questions', '', faq([
    ['Do I need an account to browse?', 'No. Anyone can browse and send an enquiry. An account is needed to save properties, place an order and track payments.'],
    ['Is BARIPLUS a bank or payment gateway?', 'No. You pay using your own bank or mobile-banking app, then submit the transaction reference. Our team verifies it against the account that received the money.'],
    ['Do you give legal advice?', 'No. We share general guidance, but for ownership checks and registration you should always use a qualified lawyer and verify documents with the relevant government offices.'],
    ['How do I list my property?', 'Contact our team. One of our agents will create and manage the listing with proper descriptions and photos.'],
    ['How is my data used?', 'Your details are used only to handle your enquiries, viewings, orders and payments. They are not shown publicly.']]))}
  ${cta('Ready to find your place?', 'Browse live properties or talk to a local agent today.', window.__cust || me)}`;
}

async function servicesPage() {
  const [cms, o] = await Promise.all([api('/content'), api('/site/overview')]);
  const lead = cms.items.find(x => x.section === 'Services') || { title: 'Guidance at every step', body: '' };
  const methods = o.methods.length ? o.methods.join(', ') : 'bank transfer and mobile banking';
  return `<div class="ab-hero"><span class="ab-eyebrow">Our services</span><h1>${esc(lead.title)}</h1><p>${esc(lead.body)}</p><div class="ab-cta-row"><button class="secondary" data-ab="go:Properties">Find a property</button><button class="secondary" data-ab="go:Contact">Ask a question</button></div></div>
  ${sec('Everything in one place', 'Whether you are buying, renting or letting out, these are the services BARIPLUS provides.', cards([
    ['🏠', 'Property search', `Browse ${o.listings} live listings with filters for category, sale or rent, location and price. Save favourites to your account.`],
    ['📅', 'Viewing booking', 'Pick a date and time on any property page. The assigned agent confirms and you get a reminder the day before.'],
    ['👤', 'Dedicated local agent', 'Every enquiry becomes a tracked lead, assigned to a local agent who follows up until it is resolved.'],
    ['💳', 'Buy or reserve online', `Place an order and pay by ${methods}. Installments are supported after a small first payment.`],
    ['🧾', 'Verified receipts', 'Each payment is checked by our team and receives a numbered, printable receipt visible in your account.'],
    ['🔑', 'Rental management', 'For rentals we set up the lease, generate monthly invoices, flag overdue rent and remind you before it is due.'],
    ['📣', 'Listing management for owners', 'Our agents create and maintain your listing with clear descriptions and photos, and feature standout properties.'],
    ['📂', 'Your personal dashboard', 'Track orders, payments, saved properties and updates from one account page.']]))}
  ${sec('Property types we cover', '', `<div class="ab-chips">${(o.categories.length ? o.categories : [{ label: 'Apartment' }, { label: 'House' }, { label: 'Villa' }, { label: 'Land' }, { label: 'Commercial' }]).map(c => `<span class="ab-chip">${esc(c.label)}${c.n ? `<small>${c.n}</small>` : ''}</span>`).join('')}</div>`)}
  ${sec('How buying works', 'Each step is recorded, so you always know where you stand.', steps([['Choose', 'Shortlist properties and ask the agent questions.'], ['Visit', 'Book a viewing and inspect in person.'], ['Verify', 'Check the documents (see the checklist below) with your lawyer.'], ['Reserve', 'Place an order and pay the first installment.'], ['Pay', 'Submit each payment reference; we verify and issue receipts.'], ['Complete', 'When fully paid, we coordinate handover and registration steps.']]))}
  ${sec('How renting works', '', steps([['Find', 'Filter for rental listings and save favourites.'], ['Visit', 'Book a viewing with the agent.'], ['Book', 'Reserve with your advance or deposit.'], ['Lease', 'We set up the lease with the rent amount and due day.'], ['Pay monthly', 'Invoices are generated automatically and reminders sent before the due date.']]))}
  ${sec('Buyer’s guide: Bangladesh property checklist', 'General information to help you ask the right questions. Always confirm details with a qualified lawyer and the relevant offices.', `<div class="ab-faq">
    <details open><summary>Documents to check before you pay anything</summary>${ticks(['The seller’s title deed and earlier deeds that show an unbroken chain of ownership', 'Updated khatian (record of rights); dag and khatian numbers should match across documents', 'Mutation (namjari) records in the seller’s name: the mutation proposal letter, the DCR (duplicate carbon receipt) and the mutation khatian', 'Land development tax (khajna) receipts, paid up to date', 'Seller’s identity (NID); a succession certificate if the property was inherited', 'Any pending cases, mortgages or bank liens on the property'])}</details>
    <details><summary>Buying a flat from a developer</summary>${ticks(['Ask for the project approval from RAJUK (or CDA, KDA, RDA or the municipality outside Dhaka) and the approved building plan', 'Under the Real Estate Development and Management Act 2010, a developer should be registered and should not sell before project approval', 'If the landowner and developer have a joint venture or power of attorney, review the registered documents', 'Get price, flat size, parking, handover date and all extra charges in writing before paying booking money', 'Confirm the deed of agreement protects your right, title and interest in the flat'])}</details>
    <details><summary>Registration and mutation: the usual steps</summary>${ticks(['Agree the price and have the sale deed prepared', 'Pay the required taxes and fees at the designated bank', 'Register the deed at the sub-registry office', 'Apply for mutation at the AC (Land) office; you receive the mutation khatian and a DCR', 'Pay land development tax in your own name'])}</details>
    <details><summary>Costs to expect when buying</summary><p>Buyers typically pay several charges on the deed value: a registration fee, stamp duty, local government tax, and a source or gain tax that varies by area and property type. New apartments from developers may also carry VAT. Published estimates of the combined total vary by location and period, often in the high single digits to low double digits as a percentage of deed value. Rates and rules are revised from time to time, and further reductions have been proposed, so confirm the current figures with the sub-registry office or your lawyer before budgeting. Also allow for lawyer fees and agent commission.</p></details></div><div class="ab-note" style="margin-top:14px">This guide is general information, not legal or financial advice. BARIPLUS does not verify title documents on your behalf. Hire an advocate to review the papers before you pay.</div>`)}
  ${sec('How you can pay', '', `<div class="ab-two"><div class="ab-card"><h3 style="margin-top:0">Accepted methods</h3><p>${esc(methods)}. Log in and open <b>My Orders</b> to see the exact account details for each method.</p></div><div class="ab-card"><h3 style="margin-top:0">What happens after you pay</h3><p>Submit the transaction ID (and an optional slip image). Our team verifies it against the receiving account, then issues your receipt and updates your order. Any payment still waiting after a day is escalated automatically.</p></div></div>`)}
  ${cmsBlocks(cms.items, 'Services')}
  ${sec('Service questions', '', faq([
    ['Do you charge a fee to use BARIPLUS?', 'Browsing and enquiring are free. Any agent commission or service charges are agreed directly with our team and stated before you commit.'],
    ['How long does payment verification take?', 'Payments are checked manually by our team. If one has not been verified within a day, it is escalated automatically.'],
    ['Can I pay in installments?', 'Yes. After a small first payment (a percentage of the price), you can pay the balance in installments, each verified separately.'],
    ['What if my payment is rejected?', 'You will see the reason in My Orders and can submit a corrected payment, for example with the right transaction ID.'],
    ['Can I cancel an order?', 'Orders with no verified payment can be cancelled any time. If you have already paid, contact us and our team will handle the refund process.'],
    ['I own a property. Can you manage it?', 'Yes. We can list it for sale or rent, handle enquiries and viewings, and manage leases and monthly rent collection records.']]))}
  ${cta('Need help choosing?', 'Tell us what you are looking for and a local agent will get back to you.', window.__cust || me)}`;
}

const prev = render;
render = async function () {
  const page = pageName();
  if (!me && (page === 'About Us' || page === 'Services')) {
    renderNav(); app.classList.remove('auth-page'); app.innerHTML = notice + '<p class="muted">Loading…</p>'; notice = '';
    try { app.innerHTML = await (page === 'About Us' ? aboutPage() : servicesPage()); } catch (e) { app.innerHTML = `<div class="notice error">${esc(e.message)}</div>`; }
    window.scrollTo({ top: 0 }); return;
  }
  return prev();
};
window.removeEventListener('popstate', window.__bpRenderC); window.removeEventListener('hashchange', window.__bpRenderC);
window.__bpRender2 = render; window.addEventListener('popstate', render); window.addEventListener('hashchange', render);
document.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (!b) return; const [a, x] = b.dataset.ab.split(':'); if (a === 'go') go(x); });
})();
