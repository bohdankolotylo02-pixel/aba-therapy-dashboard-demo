{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = typeof gsap !== 'undefined' ? gsap : null;
const ST = typeof ScrollTrigger !== 'undefined' ? ScrollTrigger : null;
if (G && ST) G.registerPlugin(ST);
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------- dates (always relative to today) ---------- */
const today = new Date();
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const weekday = d => d.toLocaleDateString('en-US', { weekday: 'long' });
const short = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
$('#today').textContent = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const monday = (() => { const d = new Date(today); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return d; })();

/* ---------- status ---------- */
const ST_ICON = { good: 'check', warn: 'clock', serious: 'alert', crit: 'stop' };
const tag = (s, label) => `<span class="tag ${s}">${ic(ST_ICON[s])}${label}</span>`;
const stIcon = s => `<span class="st ${s}">${ic(ST_ICON[s])}</span>`;

/* ---------- roles ---------- */
const ROLES = [
  { id: 'bcba', name: 'BCBA', who: 'Sara Kim', title: 'BCBA · Clinical supervisor', av: 'SK', color: '#13857b', greet: 'Good morning, Sara',
    nav: [['home', 'Overview'], ['users', 'Caseload', 18], ['target', 'Goals and programs'], ['clipboard', 'Session notes', 5], ['file', 'Treatment plans'], ['chart', 'Reports'], ['message', 'Messages', 2]] },
  { id: 'rbt', name: 'RBT', who: 'Jordan Lee', title: 'RBT · Behavior technician', av: 'JL', color: '#e8502f', greet: 'Hi Jordan, you have 3 sessions today',
    nav: [['home', 'Today'], ['calendar', 'Schedule'], ['play', 'Start session'], ['clipboard', 'My notes', 1], ['message', 'Messages']] },
  { id: 'parent', name: 'Parent', who: "Maya's family", title: 'Parent · Caregiver', av: 'MR', color: '#c98a12', greet: 'Hi! Maya had a great week',
    nav: [['home', 'Home'], ['chart', 'Progress'], ['calendar', 'Sessions'], ['message', 'Messages', 1], ['book', 'Home practice']] },
  { id: 'admin', name: 'Clinic admin', who: 'Dana Brooks', title: 'Admin · Clinic director', av: 'DB', color: '#0b2a2a', greet: 'Good morning, Dana',
    nav: [['home', 'Overview'], ['users', 'Clients'], ['users', 'Staff'], ['calendar', 'Scheduling'], ['shield', 'Authorizations', 3], ['chart', 'Reports'], ['settings', 'Settings and roles']] },
  { id: 'billing', name: 'Billing', who: 'Chris Patel', title: 'Billing · Revenue cycle', av: 'CP', color: '#566664', greet: 'Good morning, Chris',
    nav: [['home', 'Overview'], ['dollar', 'Claims', 14], ['shield', 'Authorizations'], ['file', 'Invoices'], ['chart', 'Reports']] },
];

/* ---------- building blocks ---------- */
const kpis = list => `<div class="kpis">${list.map(k => `
  <div class="kpi ${k.hl ? 'hl' : ''}"><p>${k.l}</p>
    <div class="v"><span class="num" data-v="${k.v}" data-d="${k.d || 0}" data-p="${k.pre || ''}">${k.pre || ''}${fmt(k.v, k.d || 0)}</span>${k.u ? `<small>${k.u}</small>` : ''}</div>
    <div class="note ${k.t ? 't-' + k.t : ''}">${k.i ? ic(k.i) : ''}${k.note}</div></div>`).join('')}</div>`;

const alerts = list => `<ul class="alerts">${list.map(a => `
  <li>${stIcon(a.s)}<div><b>${a.t}</b><span>${a.d}</span></div><button class="link" type="button">${a.a}</button></li>`).join('')}</ul>`;

const spark = (vals, lowGood) => {
  const w = 96, h = 30, mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1;
  const pts = vals.map((v, i) => [3 + i * (w - 6) / (vals.length - 1), h - 4 - (v - mn) / r * (h - 8)]);
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}"/><circle cx="${last[0]}" cy="${last[1]}" r="3"/></svg>`;
};

const avatar = (t, c, sm) => `<span class="av ${sm ? 'sm' : ''}" style="background:${c}">${t}</span>`;

/* ---------- views ---------- */
const VIEWS = {
  bcba: () => `
  <div class="g">
    ${kpis([
      { l: 'Active clients', v: 18, note: '2 new this month', hl: 1 },
      { l: 'Goals near mastery', v: 7, note: '3 ready to move on', t: 'good', i: 'check' },
      { l: 'Notes to sign', v: 5, note: 'Oldest is from yesterday', t: 'warn', i: 'clock' },
      { l: 'Authorizations ending', v: 3, note: 'In the next 30 days', t: 'crit', i: 'stop' },
    ])}
    <section class="panel s2 fill">
      <div class="ph"><div><h4>Maya R. is ready to move on: 3 sessions in a row above 80%</h4><p class="sub">Asks for help using words · % of trials done on her own, by session</p></div></div>
      <svg class="chart" id="lineChart" role="img" aria-label="Line chart. Baseline sessions 1 to 5 stay between 10 and 20 percent. During teaching, sessions 6 to 19 rise from 25 to 88 percent, with the last three sessions above the 80 percent mastery line."></svg>
    </section>
    <section class="panel">
      <div class="ph"><h4>Needs your attention</h4><button class="link" type="button">See all</button></div>
      ${alerts([
        { s: 'serious', t: 'Liam T. · Labels colors', d: 'No progress for 6 sessions. Review the teaching plan.', a: 'Review' },
        { s: 'crit', t: 'Noah K. · Authorization', d: 'Ends in 12 days with 18 units left.', a: 'Request' },
        { s: 'warn', t: 'Ava M. · Behavior plan review', d: `Due ${weekday(addDays(today, 4))}.`, a: 'Open' },
        { s: 'warn', t: '5 session notes', d: 'Waiting for your signature.', a: 'Sign' },
      ])}
    </section>
    <section class="panel s3">
      <div class="ph"><div><h4>Your caseload</h4><p class="sub">Sorted by what needs you first</p></div><button class="link" type="button">Open caseload</button></div>
      <div class="scroll"><table class="tbl stack">
        <thead><tr><th>Client</th><th>Main goal</th><th>Last 8 sessions</th><th>Now</th><th>Last session</th><th>Status</th></tr></thead>
        <tbody>${[
          ['Liam T.', 'LT', '#13857b', 'Labels colors', [42, 45, 44, 46, 45, 44, 45, 45], '45%', 'Yesterday', 'serious', 'Flat 6 sessions'],
          ['Noah K.', 'NK', '#6a4ce2', 'Takes turns in play', [30, 34, 40, 45, 50, 55, 58, 60], '60%', weekday(addDays(today, -3)), 'warn', 'Reassess in 9 days'],
          ['Maya R.', 'MR', '#c98a12', 'Asks for help with words', [50, 58, 68, 72, 75, 82, 85, 88], '88%', 'Today', 'good', 'Near mastery'],
          ['Ava M.', 'AM', '#e8502f', 'Elopement (behavior plan)', [6, 5, 5, 4, 3, 2, 2, 1], '1 / hr', 'Today', 'good', 'Going down'],
          ['Zoe P.', 'ZP', '#257de0', 'Toothbrushing steps', [2, 3, 3, 4, 5, 6, 6, 7], '7 of 10', weekday(addDays(today, -4)), 'good', 'On track'],
        ].map(r => `<tr><td data-l="Client"><span class="who">${avatar(r[1], r[2], 1)}${r[0]}</span></td><td data-l="Main goal">${r[3]}</td><td data-l="Last 8 sessions">${spark(r[4])}</td><td data-l="Now" class="num"><b>${r[5]}</b></td><td data-l="Last session">${r[6]}</td><td data-l="Status">${tag(r[7], r[8])}</td></tr>`).join('')}</tbody>
      </table></div>
    </section>
  </div>`,

  rbt: () => `
  <div class="g">
    ${kpis([
      { l: 'Sessions today', v: 3, note: 'Next one at 11:30', hl: 1 },
      { l: 'Hours this week', v: 24.5, d: 1, u: '/ 30', note: '5.5 hours left to schedule' },
      { l: 'Notes to finish', v: 1, note: "Maya's 9:00 session", t: 'warn', i: 'clock' },
      { l: 'Supervision this month', v: 4.2, d: 1, u: '%', note: 'Goal: at least 5% of hours', t: 'warn', i: 'clock' },
    ])}
    <section class="panel s2">
      <div class="ph"><div><h4>Today's sessions</h4><p class="sub">Tap a session to see the plan before you start</p></div></div>
      <ul class="tl">
        <li><time>9:00<small>to 11:00</small></time><div class="what"><b>Maya R.</b><span>${ic('pin')}Home visit</span></div>${tag('good', 'Done')}</li>
        <li class="now"><time>11:30<small>to 1:30</small></time><div class="what"><b>Liam T.</b><span>${ic('pin')}Clinic, room 2</span></div><a class="mini-btn" href="#session">${ic('play')}Start session</a></li>
        <li><time>3:00<small>to 5:00</small></time><div class="what"><b>Ava M.</b><span>${ic('pin')}School</span></div><span class="tag" style="background:var(--sand);color:var(--muted)">Later</span></li>
      </ul>
    </section>
    <section class="panel">
      <div class="ph"><h4>Plan for Liam's session</h4></div>
      <ul class="targets">
        <li><b>Labels colors</b><span>10 trials · model prompt</span></li>
        <li><b>Requests items</b><span>15 chances during play</span></li>
        <li><b>Copies actions</b><span>10 trials · gestural prompt</span></li>
        <li><b>Elopement</b><span>Count every time it happens</span></li>
      </ul>
      <div class="callout">${ic('shield')}<span>Behavior plan: block the door calmly and guide him back to the task.</span></div>
    </section>
    <section class="panel s3">
      <div class="ph"><div><h4>Supervision is almost on target: 4.2% of 5%</h4><p class="sub">Sara joins your session on ${weekday(addDays(today, 3))}, which brings you to about 5.1%</p></div></div>
      <div class="rows">
        <div class="row"><b>This month</b><small class="num">4.2% of hours supervised</small><div class="pb"><i style="--w:84%"></i></div></div>
        <div class="row"><b>After ${weekday(addDays(today, 3))}</b><small class="num">about 5.1%</small><div class="pb"><i style="--w:100%;background:#9ed3cb"></i></div></div>
      </div>
    </section>
  </div>`,

  parent: () => `
  <div class="g">
    <section class="panel s2 p-wins">
      <div class="ph"><div><h4>This month at a glance</h4></div></div>
      <div class="win-big"><b class="num" data-v="3" data-d="0">3</b><span>new skills learned this month</span></div>
      <div class="rings">${[
        ['Asks for help with words', 88, '#13857b'],
        ['Waits for her turn', 64, '#e0a21b'],
        ['Brushes teeth on her own', 70, '#e8502f'],
      ].map(g => `<div class="ringc"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rt" cx="60" cy="60" r="48"/><circle class="rv" cx="60" cy="60" r="48" stroke="${g[2]}" stroke-dasharray="301.6" stroke-dashoffset="${301.6 * (1 - g[1] / 100)}" data-off="${301.6 * (1 - g[1] / 100)}"/><text x="60" y="67" text-anchor="middle">${g[1]}%</text></svg><p>${g[0]}</p></div>`).join('')}</div>
    </section>
    <section class="panel">
      <div class="ph"><h4>Next session</h4></div>
      <div class="p-next" style="margin-bottom:14px"><span class="ico">${ic('calendar')}</span><div><b>Tomorrow, 9:00 to 11:00</b><small>With Jordan, at home</small></div></div>
      <div class="rows">
        <div class="row"><b>Sessions this month</b><small class="num">11 of 12 done</small><div class="pb"><i style="--w:92%"></i></div></div>
      </div>
      <button class="mini-btn" type="button" style="margin-top:16px">${ic('message')}Message Jordan</button>
    </section>
    <section class="panel s2">
      <div class="ph"><h4>A note from Sara, Maya's BCBA</h4></div>
      <p class="quote">“Maya asked for help 12 times today without a reminder. That's a big step. She's ready to start practicing this at school too.”</p>
      <div class="byline">${avatar('SK', '#13857b', 1)}Sara Kim, BCBA · today</div>
    </section>
    <section class="panel">
      <div class="ph"><h4>Try this at home</h4></div>
      <p style="font-size:14.5px">At snack time, wait 3 seconds before helping. Give Maya the chance to ask with words first.</p>
      <ol class="steps-sm"><li>Hold the snack where she can see it</li><li>Count to 3 in your head</li><li>Praise her right away when she asks</li></ol>
    </section>
  </div>`,

  admin: () => `
  <div class="g">
    ${kpis([
      { l: 'Active clients', v: 64, note: '5 on the waitlist', hl: 1 },
      { l: 'Sessions this week', v: 312, note: '18 more than last week', t: 'good', i: 'check' },
      { l: 'Staff utilization', v: 87, u: '%', note: 'Target 85%', t: 'good', i: 'check' },
      { l: 'Cancellations', v: 4.1, d: 1, u: '%', note: 'Down from 5.3%', t: 'good', i: 'check' },
    ])}
    <section class="panel s2 fill">
      <div class="ph"><div><h4>Delivered hours reached 96% of authorized hours last week</h4><p class="sub">Therapy hours per week, last 8 weeks</p></div>
      <div class="legend"><span><i style="background:#c9d6d3"></i>Authorized</span><span><i style="background:var(--teal)"></i>Delivered</span></div></div>
      <svg class="chart" id="barChart" role="img" aria-label="Grouped bar chart of authorized and delivered hours for the last 8 weeks. Delivered hours rise from 1,010 to 1,196, reaching 96 percent of the 1,240 authorized hours."></svg>
    </section>
    <section class="panel">
      <div class="ph"><h4>Authorizations ending soon</h4><button class="link" type="button">See all</button></div>
      <div class="rows">${[
        ['Noah K.', 82, 12, '#dc3c3d'], ['Ella S.', 64, 20, '#f2a600'], ['Ben W.', 91, 25, '#f2a600'],
      ].map(a => `<div class="row"><b>${a[0]}</b><small class="num">${a[1]}% used · ends in ${a[2]} days</small><div class="pb"><i style="--w:${a[1]}%;background:${a[3]}"></i></div></div>`).join('')}</div>
      <div class="callout">${ic('alert')}<span>Start renewal requests 30 days before the end date to avoid gaps in therapy.</span></div>
    </section>
    <section class="panel s3">
      <div class="ph"><div><h4>Team</h4><p class="sub">Utilization this week and credentials coming up for renewal</p></div><button class="link" type="button">Manage staff</button></div>
      <div class="scroll"><table class="tbl stack">
        <thead><tr><th>Staff</th><th>Role</th><th>Hours</th><th>Utilization</th><th>Credentials</th></tr></thead>
        <tbody>${[
          ['Jordan Lee', 'JL', '#e8502f', 'RBT', 27.5, 92, ['warn', 'Renewal in 18 days']],
          ['Priya Nair', 'PN', '#257de0', 'RBT', 25.5, 85, ['good', 'Up to date']],
          ['Marcus Hill', 'MH', '#6a4ce2', 'RBT', 23.5, 78, ['good', 'Up to date']],
          ['Elena Cruz', 'EC', '#c98a12', 'BCaBA', 19, 64, ['serious', 'CPR expired']],
          ['Sara Kim', 'SK', '#13857b', 'BCBA', 31, 88, ['good', 'Up to date']],
        ].map(s => `<tr><td data-l="Staff"><span class="who">${avatar(s[1], s[2], 1)}${s[0]}</span></td><td data-l="Role">${s[3]}</td><td data-l="Hours" class="num">${fmt(s[4], 1)}</td><td data-l="Utilization"><div style="display:flex;align-items:center;gap:10px"><div class="pb" style="flex:1;min-width:80px"><i style="--w:${s[5]}%;${s[5] < 70 ? 'background:#f2a600' : ''}"></i></div><span class="num">${s[5]}%</span></div></td><td data-l="Credentials">${tag(s[6][0], s[6][1])}</td></tr>`).join('')}</tbody>
      </table></div>
    </section>
  </div>`,

  billing: () => `
  <div class="g">
    ${kpis([
      { l: 'Claims this month', v: 418, note: 'Across 64 clients', hl: 1 },
      { l: 'Paid', v: 86240, pre: '$', note: '318 claims', t: 'good', i: 'check' },
      { l: 'Denial rate', v: 3.4, d: 1, u: '%', note: 'Down from 4.6%', t: 'good', i: 'check' },
      { l: 'Days to get paid', v: 18, note: 'Average this month' },
    ])}
    <section class="panel s2">
      <div class="ph"><div><h4>Most claims are paid: 318 of 418</h4><p class="sub">Claims by status this month</p></div></div>
      <div>${[
        ['Paid', 318, 'var(--teal)'], ['Submitted', 64, '#9ed3cb'], ['Draft', 22, '#c9d6d3'], ['Denied', 14, '#dc3c3d'],
      ].map(b => `<div class="hb"><span>${b[0]}</span><div class="track"><i style="--w:${(b[1] / 318 * 100).toFixed(1)}%;background:${b[2]}"></i></div><b>${b[1]}</b></div>`).join('')}</div>
    </section>
    <section class="panel">
      <div class="ph"><h4>Denied claims to fix</h4><span class="tag crit">${ic('stop')}14</span></div>
      ${alerts([
        { s: 'serious', t: 'Missing signature on note', d: '6 claims · send to BCBA to sign', a: 'Fix' },
        { s: 'serious', t: 'Authorization number mismatch', d: '5 claims', a: 'Fix' },
        { s: 'warn', t: 'Wrong place of service', d: '3 claims', a: 'Fix' },
      ])}
    </section>
    <section class="panel s3">
      <div class="ph"><div><h4>Units billed by service code</h4><p class="sub">1 unit = 15 minutes</p></div><button class="link" type="button">Export</button></div>
      <div class="scroll"><table class="tbl stack">
        <thead><tr><th>Code</th><th>Service</th><th>Units</th><th>Hours</th><th>Share of units</th></tr></thead>
        <tbody>${[
          ['97153', 'Direct therapy by RBT', 1240], ['97155', 'Plan changes by BCBA', 310], ['97156', 'Parent training', 86], ['97151', 'Assessment', 48],
        ].map((c, _, all) => { const tot = all.reduce((s, x) => s + x[2], 0); const p = c[2] / tot * 100; return `<tr><td data-l="Code"><b>${c[0]}</b></td><td data-l="Service">${c[1]}</td><td data-l="Units" class="num">${fmt(c[2])}</td><td data-l="Hours" class="num">${fmt(c[2] / 4, c[2] % 4 ? 1 : 0)}</td><td data-l="Share of units"><div style="display:flex;align-items:center;gap:10px"><div class="pb" style="flex:1;min-width:80px"><i style="--w:${p.toFixed(1)}%"></i></div><span class="num">${Math.round(p)}%</span></div></td></tr>`; }).join('')}</tbody>
      </table></div>
    </section>
  </div>`,
};

/* ---------- charts ---------- */
const app = $('#app'), tip = $('#tip');
function showTip(svg, x, y, html) {
  const a = app.getBoundingClientRect(), r = svg.getBoundingClientRect();
  const sx = r.width / (svg.viewBox.baseVal.width || r.width);
  tip.innerHTML = html; tip.hidden = false;
  let left = r.left - a.left + x * sx;
  left = Math.max(90, Math.min(a.width - 90, left));
  tip.style.left = left + 'px'; tip.style.top = (r.top - a.top + y * sx) + 'px';
}
const hideTip = () => { tip.hidden = true; };

function lineChart(svg) {
  const data = [10, 20, 15, 20, 10, 25, 35, 40, 38, 50, 55, 60, 58, 68, 72, 75, 82, 85, 88];
  const W = svg.clientWidth || 600, H = svg.clientHeight || 270, m = { l: 42, r: 12, t: 26, b: 30 };
  const x = i => m.l + i / (data.length - 1) * (W - m.l - m.r);
  const y = v => m.t + (1 - v / 100) * (H - m.t - m.b);
  const px = (x(4) + x(5)) / 2;
  let s = `<defs><linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13857b" stop-opacity=".18"/><stop offset="1" stop-color="#13857b" stop-opacity="0"/></linearGradient></defs>`;
  [0, 25, 50, 75, 100].forEach(g => { s += `<line class="${g ? 'gl' : 'base'}" x1="${m.l}" x2="${W - m.r}" y1="${y(g)}" y2="${y(g)}"/><text x="${m.l - 8}" y="${y(g) + 4}" text-anchor="end">${g}%</text>`; });
  s += `<line class="mastery" x1="${px}" x2="${W - m.r}" y1="${y(80)}" y2="${y(80)}"/><text class="ml" x="${px + 8}" y="${y(80) - 7}">Mastery 80%</text>`;
  s += `<line class="phase" x1="${px}" x2="${px}" y1="${m.t - 16}" y2="${H - m.b}"/><text class="pl" x="${px - 8}" y="${m.t - 6}" text-anchor="end">Baseline</text><text class="pl" x="${px + 8}" y="${m.t - 6}">Teaching</text>`;
  data.forEach((v, i) => { if (i % 3 === 0 || i === data.length - 1) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${i + 1}</text>`; });
  const seg = (a, b) => data.slice(a, b).map((v, j) => `${j ? 'L' : 'M'}${x(a + j).toFixed(1)},${y(v).toFixed(1)}`).join('');
  s += `<path class="area" d="${seg(5, data.length)}L${x(data.length - 1)},${y(0)}L${x(5)},${y(0)}Z"/>`;
  s += `<path class="ln" d="${seg(0, 5)}"/><path class="ln" d="${seg(5, data.length)}"/>`;
  s += `<line class="xh" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" style="opacity:0"/>`;
  data.forEach((v, i) => { s += `<circle class="pt ${i >= 16 ? 'hot' : ''}" cx="${x(i)}" cy="${y(v)}" r="4.5"/>`; });
  s += `<circle class="ring" r="8" cx="-20" cy="-20" style="opacity:0"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
  const xh = $('.xh', svg), ring = $('.ring', svg);
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect();
    const i = Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left) * W / r.width - m.l) / (W - m.l - m.r) * (data.length - 1))));
    xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.style.opacity = 1;
    ring.setAttribute('cx', x(i)); ring.setAttribute('cy', y(data[i])); ring.style.opacity = 1;
    const ph = i < 5 ? 'Baseline' : 'Teaching';
    showTip(svg, x(i), y(data[i]), `<b>Session ${i + 1} · ${data[i]}%</b><span>${ph}${i >= 16 ? ' · above mastery' : ''}</span>`);
  };
  svg.onpointerleave = () => { xh.style.opacity = 0; ring.style.opacity = 0; hideTip(); };
}

function barChart(svg) {
  const auth = [1180, 1180, 1200, 1200, 1220, 1220, 1240, 1240];
  const del = [1010, 1045, 1080, 1065, 1120, 1150, 1175, 1196];
  const weeks = auth.map((_, i) => addDays(monday, -7 * (7 - i)));
  const W = svg.clientWidth || 600, H = svg.clientHeight || 270, m = { l: 48, r: 8, t: 12, b: 30 }, max = 1500;
  const y = v => m.t + (1 - v / max) * (H - m.t - m.b);
  const gw = (W - m.l - m.r) / auth.length, bw = Math.max(6, Math.min(20, gw * .3));
  const bar = (x, v, c) => { const t = y(v), b = y(0), r = Math.min(4, bw / 2); return `<path class="${c}" d="M${x},${b}V${t + r}Q${x},${t} ${x + r},${t}H${x + bw - r}Q${x + bw},${t} ${x + bw},${t + r}V${b}Z"/>`; };
  let s = '';
  [0, 500, 1000, 1500].forEach(g => { s += `<line class="${g ? 'gl' : 'base'}" x1="${m.l}" x2="${W - m.r}" y1="${y(g)}" y2="${y(g)}"/><text x="${m.l - 8}" y="${y(g) + 4}" text-anchor="end">${fmt(g)}</text>`; });
  auth.forEach((a, i) => {
    const cx = m.l + gw * i + gw / 2;
    s += `<g class="grp" data-i="${i}">${bar(cx - bw - 1, a, 'b1')}${bar(cx + 1, del[i], 'b2')}<rect class="hit" x="${m.l + gw * i}" y="${m.t}" width="${gw}" height="${H - m.t - m.b}"/></g>`;
    if (W > 520 || i % 2 === 1) s += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${short(weeks[i])}</text>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
  $$('.grp', svg).forEach(g => {
    const i = +g.dataset.i, cx = m.l + gw * i + gw / 2;
    g.onpointerenter = () => { g.classList.add('hovg'); showTip(svg, cx, y(auth[i]), `<b>Week of ${short(weeks[i])}</b><span>${fmt(del[i])} of ${fmt(auth[i])} hours · ${Math.round(del[i] / auth[i] * 100)}%</span>`); };
    g.onpointerleave = () => { g.classList.remove('hovg'); hideTip(); };
  });
}

let chartObs = null;
function watchChart(svg, fn) {
  if (chartObs) chartObs.disconnect();
  if (!svg) return;
  fn(svg);
  chartObs = new ResizeObserver(() => fn(svg));
  chartObs.observe(svg);
}

/* ---------- role switching ---------- */
const view = $('#view'), sideNav = $('#sideNav'), sideUser = $('#sideUser'), greet = $('#greet'), url = $('#url'), tabs = $('#roles');
tabs.innerHTML = ROLES.map((r, i) => `<button class="role" type="button" role="tab" id="tab-${r.id}" aria-selected="${i === 0}" data-r="${r.id}">${avatar(r.av, r.color, 1)}${r.name}</button>`).join('');
let current = null;

function animateIn() {
  if (!G || reduce) return;
  const bars = view.querySelectorAll('.pb i, .hb .track i');
  G.from(view.querySelectorAll('.kpi, .panel'), { opacity: 0, y: 22, duration: .6, stagger: .06, ease: 'power3.out', clearProps: 'opacity,transform' });
  view.querySelectorAll('.num[data-v]').forEach(el => {
    const v = +el.dataset.v, d = +el.dataset.d, p = el.dataset.p || '', o = { n: 0 };
    G.to(o, { n: v, duration: 1.2, ease: 'power2.out', onUpdate: () => { el.textContent = p + fmt(o.n, d); } });
  });
  if (bars.length) G.from(bars, { width: 0, duration: 1.1, ease: 'power3.out', stagger: .04, clearProps: 'width' });
  view.querySelectorAll('.rv').forEach(c => G.fromTo(c, { attr: { 'stroke-dashoffset': 301.6 } }, { attr: { 'stroke-dashoffset': +c.dataset.off }, duration: 1.4, ease: 'power3.out' }));
}

function setRole(id, anim = true) {
  if (id === current) return;
  current = id;
  const r = ROLES.find(x => x.id === id);
  $$('.role', tabs).forEach(b => b.setAttribute('aria-selected', String(b.dataset.r === id)));
  view.setAttribute('aria-labelledby', 'tab-' + id);
  const paint = () => {
    hideTip();
    sideNav.innerHTML = r.nav.map(([i, l, n], k) => `<a href="#" class="${k ? '' : 'on'}">${ic(i)}<span>${l}</span>${n ? `<b class="n">${n}</b>` : ''}</a>`).join('');
    sideUser.innerHTML = `${avatar(r.av, r.color)}<div><b>${r.who}</b><small>${r.title}</small></div>`;
    greet.textContent = r.greet;
    url.textContent = 'app.bloomtrack.example/' + r.id;
    view.innerHTML = VIEWS[id]();
    watchChart($('#lineChart', view) || $('#barChart', view), $('#lineChart', view) ? lineChart : barChart);
    if (anim) animateIn();
  };
  if (G && !reduce && view.children.length) {
    G.to(view.children, { opacity: 0, y: 10, duration: .2, ease: 'power1.in', onComplete: () => { G.set(view.children, { clearProps: 'all' }); paint(); } });
  } else paint();
}
tabs.addEventListener('click', e => { const b = e.target.closest('.role'); if (b) setRole(b.dataset.r); });
tabs.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const i = ROLES.findIndex(r => r.id === current), n = (i + (e.key === 'ArrowRight' ? 1 : -1) + ROLES.length) % ROLES.length;
  setRole(ROLES[n].id); $('#tab-' + ROLES[n].id).focus();
});
setRole('bcba', false);
if (G && ST && !reduce) ST.create({ trigger: '#app', start: 'top 70%', once: true, onEnter: animateIn });
sideNav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); $$('a', sideNav).forEach(x => x.classList.toggle('on', x === a)); });

/* ---------- session tablet ---------- */
const PROMPTS = [['V', 'Verbal'], ['M', 'Model'], ['G', 'Gestural'], ['P', 'Physical']];
const T = { trials: [{ k: 'I' }, { k: 'I' }, { k: 'P', p: 'M' }, { k: 'I' }, { k: 'N' }, { k: 'I' }], prompt: 'M', beh: { elope: 2, protest: 0 }, durOn: false, dur: 0, durStart: 0, t0: Date.now() - (41 * 60 + 7) * 1000 };
const trialsEl = $('#trials'), statEl = $('#tStat'), savedEl = $('#saved');
const promptsEl = $('#prompts');
promptsEl.innerHTML = PROMPTS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === T.prompt}" data-p="${k}">${l}</button>`).join('');
promptsEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  T.prompt = b.dataset.p;
  $$('button', promptsEl).forEach(x => x.setAttribute('aria-checked', String(x === b)));
  $('#pLabel').textContent = PROMPTS.find(p => p[0] === T.prompt)[1] + ' prompt';
});
function drawTrials(popLast) {
  trialsEl.innerHTML = Array.from({ length: 10 }, (_, i) => {
    const t = T.trials[i];
    if (!t) return `<span class="trial" aria-hidden="true"></span>`;
    const lbl = t.k === 'I' ? '+' : t.k === 'N' ? '−' : t.p;
    return `<span class="trial ${t.k} ${popLast && i === T.trials.length - 1 ? 'pop' : ''}" title="Trial ${i + 1}">${lbl}</span>`;
  }).join('');
  const n = T.trials.length, ind = T.trials.filter(t => t.k === 'I').length;
  statEl.textContent = n ? `${n} of 10 trials · ${Math.round(ind / n * 100)}% on his own` : 'New set · 0 of 10 trials';
}
function flashSaved(msg) {
  savedEl.lastChild.textContent = msg || 'Saved';
  if (G && !reduce) G.fromTo(savedEl, { scale: .9, opacity: .4 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(3)' });
}
$$('.act').forEach(b => b.addEventListener('click', () => {
  if (T.trials.length >= 10) T.trials = [];
  const k = b.dataset.act;
  T.trials.push(k === 'P' ? { k, p: T.prompt } : { k });
  drawTrials(true);
  flashSaved(T.trials.length === 10 ? 'Set complete · saved' : 'Saved');
}));
$('#undo').addEventListener('click', () => { if (T.trials.length) { T.trials.pop(); drawTrials(); flashSaved('Undone · saved'); } });
$$('[data-b]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.b; T.beh[k] = Math.max(0, T.beh[k] + +b.dataset.d);
  $('#b-' + k).textContent = T.beh[k]; flashSaved();
}));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const durNow = () => T.dur + (T.durOn ? (Date.now() - T.durStart) / 1000 : 0);
$('#durBtn').addEventListener('click', e => {
  const b = e.currentTarget;
  if (T.durOn) { T.dur = durNow(); T.durOn = false; b.textContent = 'Start'; b.classList.remove('on'); flashSaved(); }
  else { T.durOn = true; T.durStart = Date.now(); b.textContent = 'Stop'; b.classList.add('on'); }
});
setInterval(() => {
  const s = Math.floor((Date.now() - T.t0) / 1000);
  $('#timer').textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':');
  if (T.durOn) $('#durT').textContent = mmss(durNow());
}, 1000);
$$('#sTabs button').forEach(b => b.addEventListener('click', () => $$('#sTabs button').forEach(x => x.classList.toggle('on', x === b))));
const draft = $('#draft');
$('#endS').addEventListener('click', () => {
  const n = T.trials.length, ind = T.trials.filter(t => t.k === 'I').length;
  const used = [...new Set(T.trials.filter(t => t.k === 'P').map(t => PROMPTS.find(p => p[0] === t.p)[1].toLowerCase()))];
  const d = durNow();
  const parts = [
    n ? `Liam worked on labeling colors. He completed ${n} trial${n > 1 ? 's' : ''} and answered on his own in ${Math.round(ind / n * 100)}% of them.` : 'Liam worked on labeling colors. No trials were recorded in this set.',
    used.length ? `Prompts used: ${used.join(', ')}.` : 'No prompts were needed.',
    `Elopement happened ${T.beh.elope} time${T.beh.elope === 1 ? '' : 's'}; the behavior plan was followed each time.`,
    T.beh.protest ? `Vocal protest: ${T.beh.protest} time${T.beh.protest === 1 ? '' : 's'}.` : '',
    d >= 1 ? `Tantrum time: ${mmss(d)} in total.` : '',
  ];
  $('#draftText').textContent = parts.filter(Boolean).join(' ');
  draft.hidden = false;
  if (G && !reduce) G.from('.draft-card', { y: 30, opacity: 0, scale: .96, duration: .45, ease: 'power3.out' });
  $('#draftX').focus();
});
const closeDraft = () => { draft.hidden = true; $('#endS').focus(); };
$('#draftX').addEventListener('click', closeDraft);
$('#draftEdit').addEventListener('click', closeDraft);
$('#draftSend').addEventListener('click', () => { closeDraft(); flashSaved('Note sent to Sara'); });
draft.addEventListener('keydown', e => { if (e.key === 'Escape') closeDraft(); });
drawTrials();

/* ---------- film strip ---------- */
const CLIPS = [
  [8781, 'Learning at the table', 'Data collected on a tablet, right in the moment'],
  [10471, 'Play-based teaching', 'Skills taught through the things children love'],
  [42165, 'Fine motor skills', 'Small steps, tracked one trial at a time'],
  [36046, 'Social skills groups', 'Turn-taking, sharing and playing together'],
  [34145, 'Focus and independence', 'Progress you can see session after session'],
  [33729, 'Family time', 'Skills that carry over to home and community'],
];
const track = $('#track');
track.innerHTML = CLIPS.map(([id, t, d], i) => `<figure class="clip"><video muted loop playsinline preload="none" poster="https://assets.mixkit.co/videos/${id}/${id}-thumb-720-0.jpg"><source src="https://assets.mixkit.co/videos/${id}/${id}-720.mp4" type="video/mp4"></video><span class="tc"><i></i>Clip ${i + 1} of ${CLIPS.length}</span><figcaption>${t}<span>${d}</span></figcaption></figure>`).join('');
const clips = $$('.clip', track);
function coverflow() {
  const mid = innerWidth / 2;
  clips.forEach(c => {
    const r = c.getBoundingClientRect();
    const d = Math.max(-1.4, Math.min(1.4, (r.left + r.width / 2 - mid) / mid));
    c.style.transform = `perspective(1400px) rotateY(${(-d * 22).toFixed(2)}deg) scale(${(1 - Math.abs(d) * .08).toFixed(3)})`;
  });
}
if (!reduce) { $('#strip').addEventListener('scroll', coverflow, { passive: true }); addEventListener('resize', coverflow); coverflow(); }

/* ---------- videos: play only when visible ---------- */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !reduce) { const p = v.play(); if (p) p.catch(() => {}); }
  else v.pause();
}), { threshold: .2 });
$$('video').forEach(v => { v.muted = true; vio.observe(v); });

/* ---------- permissions matrix ---------- */
const PR = [['admin', 'Clinic admin'], ['bcba', 'BCBA'], ['rbt', 'RBT'], ['parent', 'Parent'], ['billing', 'Billing']];
const PERMS = [
  ['View client records', { admin: 'yes', bcba: 'Own caseload', rbt: 'Assigned clients', parent: 'Own child', billing: 'Billing details only' }],
  ['Edit treatment plans and behavior plans', { bcba: 'yes' }],
  ['Record session data', { bcba: 'yes', rbt: 'yes' }],
  ['Sign session notes', { bcba: 'yes', rbt: 'Own sessions' }],
  ['See progress reports', { admin: 'yes', bcba: 'yes', rbt: 'Assigned clients', parent: 'Simple view' }],
  ['Billing and claims', { admin: 'yes', billing: 'yes' }],
  ['Manage staff and roles', { admin: 'yes' }],
  ['View audit log', { admin: 'yes' }],
];
const cell = v => v === 'yes' ? `<span class="cell yes">${ic('check')}Full access</span>`
  : v ? `<span class="cell part">${ic('eye')}${v}</span>`
  : `<span class="cell no">${ic('lock')}<span class="t">No access</span></span>`;
const matrix = $('#matrix');
matrix.innerHTML = `<thead><tr><th scope="col">Permission</th>${PR.map(([k, l]) => `<th scope="col" data-r="${k}">${l}</th>`).join('')}</tr></thead>
<tbody>${PERMS.map(([p, m]) => `<tr><th scope="row">${p}</th>${PR.map(([k]) => `<td data-r="${k}">${cell(m[k])}</td>`).join('')}</tr>`).join('')}</tbody>`;
const permRoles = $('#permRoles');
permRoles.innerHTML = PR.map(([k, l]) => `<button class="role" type="button" role="tab" aria-selected="false" data-r="${k}" style="padding-left:18px">${l}</button>`).join('');
function setPerm(k) {
  $$('.role', permRoles).forEach(b => b.setAttribute('aria-selected', String(b.dataset.r === k)));
  $$('[data-r]', matrix).forEach(c => { const on = c.dataset.r === k; c.classList.toggle('hot', on); c.classList.toggle('dim', !on); c.classList.toggle('hide', !on); });
  if (G && !reduce) G.from($$(`td[data-r="${k}"] .cell`, matrix), { scale: .7, opacity: 0, duration: .4, stagger: .04, ease: 'back.out(2)' });
}
permRoles.addEventListener('click', e => { const b = e.target.closest('.role'); if (b) setPerm(b.dataset.r); });
setPerm('rbt');

/* ---------- parent phone tilt ---------- */
const pv = $('#pv'), phone = $('#phone');
if (G && !reduce && innerWidth > 420) G.set(phone, { rotateY: 14, rotateX: 4 });
if (G && !reduce && matchMedia('(pointer:fine)').matches) {
  pv.addEventListener('pointermove', e => {
    const r = pv.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    G.to(phone, { rotateY: 14 + dx * 16, rotateX: 4 - dy * 12, duration: .8, ease: 'power3.out' });
  });
  pv.addEventListener('pointerleave', () => G.to(phone, { rotateY: 14, rotateX: 4, duration: 1, ease: 'power3.out' }));
}

/* ---------- smooth scroll + nav ---------- */
let lenis = null;
if (G && ST && !reduce && window.Lenis) {
  lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ST.update);
  G.ticker.add(t => lenis.raf(t * 1000));
  G.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('#sideNav')) return;
  const id = a.getAttribute('href');
  if (id === '#') { e.preventDefault(); return; }
  const t = $(id); if (!t) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(t, { offset: -76, duration: 1.4 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});
const nav = $('#nav');
const lightSecs = $$('.band.light');
function navTone() {
  const y = 40;
  nav.classList.toggle('on-light', lightSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
}
addEventListener('scroll', navTone, { passive: true }); navTone();

/* ---------- motion ---------- */
function splitWords(el) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(part)); return; }
        const o = document.createElement('span'), i = document.createElement('span');
        o.className = 'w'; i.textContent = part; o.appendChild(i); f.appendChild(o);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el);
  return $$('.w>span', el);
}

if (G && ST && !reduce) {
  // headline word reveals
  $$('[data-split]').forEach(h => {
    const words = splitWords(h);
    const inHero = h.closest('.hero');
    const v = { yPercent: 115, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: .055, delay: inHero ? .15 : 0 };
    if (!inHero) v.scrollTrigger = { trigger: h, start: 'top 85%' };
    G.from(words, v);
  });
  G.from('.hero .pill, .hero .lead, .hero .cta-row, .hero-facts li', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: .08, delay: .5 });

  // reel: grows from a card to full width, film zooms out
  const reel = $('#reel');
  const side = () => Math.max(reel.clientWidth * .05, 16, (reel.clientWidth - 1240) / 2);
  G.fromTo(reel, { clipPath: () => `inset(0px ${side()}px 0px ${side()}px round 28px)` },
    { clipPath: 'inset(0px 0px 0px 0px round 0px)', ease: 'none', scrollTrigger: { trigger: reel, start: 'top 80%', end: 'top 8%', scrub: true, invalidateOnRefresh: true } });
  G.fromTo('#reel video', { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: reel, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo('.c1', { y: 60 }, { y: -40, ease: 'none', scrollTrigger: { trigger: reel, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo('.c2', { y: 90 }, { y: -90, ease: 'none', scrollTrigger: { trigger: reel, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo('.c3', { y: 120 }, { y: -30, ease: 'none', scrollTrigger: { trigger: reel, start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.chip', { opacity: 0, scale: .8, duration: .8, ease: 'back.out(2)', stagger: .15, scrollTrigger: { trigger: reel, start: 'top 75%' } });

  // dashboard frame: tilted in 3D, flattens as it arrives
  G.fromTo('#app', { rotateX: 22, y: 80, scale: .92 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.stage', start: 'top 95%', end: 'top 20%', scrub: true } });

  // tablet swings in
  G.from('#tablet', { rotateY: -40, rotateX: 18, y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#tablet', start: 'top 80%' }, clearProps: 'transform,opacity' });
  G.from('.ticks li', { opacity: 0, x: -24, duration: .7, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#session .ticks', start: 'top 85%' } });

  // film strip: pinned horizontal scroll on large screens
  const mm = G.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#strip', start: 'center center', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: coverflow, onRefresh: coverflow } });
  });

  // parents
  G.fromTo('#phone', { y: 120, rotateY: 40, rotateX: 4, opacity: 0 }, { y: 0, rotateY: 14, rotateX: 4, opacity: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#pv', start: 'top 75%' } });
  G.fromTo('.pv-video', { clipPath: 'inset(0% 0% 0% 100% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '#pv', start: 'top 80%' } });

  // security points + shield float
  G.from('.sec-points li', { opacity: 0, y: 30, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.sec-points', start: 'top 88%' } });
  G.to('.shield-art', { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // plan progress line
  const vertical = () => matchMedia('(max-width: 900px)').matches;
  G.fromTo('.steps .bar', { scaleX: () => vertical() ? 1 : 0, scaleY: () => vertical() ? 0 : 1 }, { scaleX: 1, scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top 75%', end: 'bottom 55%', scrub: true, invalidateOnRefresh: true } });
  G.from('.steps li', { opacity: 0, y: 30, duration: .8, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '#steps', start: 'top 80%' } });

  // finale video slow zoom
  G.fromTo('.finale video', { scale: 1.25 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.finale', start: 'top bottom', end: 'bottom top', scrub: true } });

  addEventListener('load', () => ST.refresh());
}
}
