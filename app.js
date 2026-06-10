/* ============================================================
   Command Centre — app logic
   Data lives in localStorage. Sample data seeded on first run.
   ============================================================ */

const LS_KEY = 'commandCentre.v1';

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const fmtMoney = (n, dp = 0) =>
  new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n);

const fmtSigned = (n, dp = 0) => (n >= 0 ? '+' : '') + fmtMoney(n, dp);

const fmtDate = iso => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
};

const todayISO = () => new Date().toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const thisMonth = () => todayISO().slice(0, 7); // "2026-06"
const lastMonth = () => {
  const d = new Date(); d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};

/* ---------- sample data ---------- */
function sampleData() {
  const tm = thisMonth(), lm = lastMonth();
  return {
    trades: [
      { id: uid(), date: '2026-02-04', market: 'FX', symbol: 'AUDUSD', direction: 'Long', pnl: 420, notes: 'London session breakout' },
      { id: uid(), date: '2026-02-12', market: 'Stock', symbol: 'WBT.AU', direction: 'Long', pnl: 870, notes: 'Fib + EMA confluence pullback' },
      { id: uid(), date: '2026-02-19', market: 'FX', symbol: 'GBPJPY', direction: 'Short', pnl: -310, notes: 'Stopped on news spike' },
      { id: uid(), date: '2026-03-03', market: 'FX', symbol: 'XAUUSD', direction: 'Long', pnl: 1240, notes: 'Gold trend continuation' },
      { id: uid(), date: '2026-03-11', market: 'Stock', symbol: 'PLS.AU', direction: 'Long', pnl: 650, notes: 'Scanner setup, held 6 days' },
      { id: uid(), date: '2026-03-24', market: 'FX', symbol: 'EURUSD', direction: 'Short', pnl: -180, notes: 'Counter-trend, cut early' },
      { id: uid(), date: '2026-04-02', market: 'Stock', symbol: 'SBM.AU', direction: 'Long', pnl: 1130, notes: 'Pullback into 61.8 fib' },
      { id: uid(), date: '2026-04-15', market: 'FX', symbol: 'AUDUSD', direction: 'Long', pnl: 390, notes: 'RBA hold, risk-on' },
      { id: uid(), date: '2026-04-28', market: 'FX', symbol: 'GBPJPY', direction: 'Long', pnl: -420, notes: 'Choppy range, bad entry' },
      { id: uid(), date: '2026-05-06', market: 'Stock', symbol: 'WBT.AU', direction: 'Long', pnl: 980, notes: 'Re-entry on 20 EMA bounce' },
      { id: uid(), date: '2026-05-14', market: 'FX', symbol: 'XAUUSD', direction: 'Long', pnl: 760, notes: 'Trend pullback' },
      { id: uid(), date: '2026-05-22', market: 'FX', symbol: 'EURUSD', direction: 'Long', pnl: -250, notes: 'Faded too early' },
      { id: uid(), date: `${lm}-29`, market: 'Stock', symbol: 'PLS.AU', direction: 'Long', pnl: 540, notes: 'Lithium momentum' },
      { id: uid(), date: `${tm}-03`, market: 'FX', symbol: 'AUDUSD', direction: 'Short', pnl: 480, notes: 'USD strength post-NFP' },
      { id: uid(), date: `${tm}-08`, market: 'Stock', symbol: 'SBM.AU', direction: 'Long', pnl: 720, notes: 'Scanner alert, gold sector run' },
      { id: uid(), date: `${tm}-09`, market: 'FX', symbol: 'GBPJPY', direction: 'Long', pnl: -190, notes: 'Tight stop, no follow-through' },
    ],
    vehicles: [
      { id: 'v1', name: 'LandCruiser 79 Series', rego: '4X4-001', status: 'hired', dayRate: 285, note: 'Hired to Mitchell Mining — returns 14 Jun' },
      { id: 'v2', name: 'LandCruiser Prado', rego: '4X4-002', status: 'hired', dayRate: 220, note: 'Hired to Apex Surveying — returns 12 Jun' },
      { id: 'v3', name: 'Toyota Hilux SR5', rego: '4X4-003', status: 'available', dayRate: 195, note: 'Ready — detailed and fuelled' },
      { id: 'v4', name: 'Ford Ranger Raptor', rego: '4X4-004', status: 'hired', dayRate: 240, note: 'Hired to Cape Tours — returns 20 Jun' },
      { id: 'v5', name: 'Nissan Patrol Y62', rego: '4X4-005', status: 'maintenance', dayRate: 230, note: 'Brake service — quote awaiting approval' },
      { id: 'v6', name: 'Toyota Hilux Rogue', rego: '4X4-006', status: 'available', dayRate: 205, note: 'Ready — new all-terrains fitted' },
    ],
    bookings: [
      { id: uid(), customer: 'Mitchell Mining', vehicleId: 'v1', start: '2026-06-01', end: '2026-06-14', value: 3990, status: 'active' },
      { id: uid(), customer: 'Apex Surveying', vehicleId: 'v2', start: '2026-06-05', end: '2026-06-12', value: 1540, status: 'active' },
      { id: uid(), customer: 'Cape Tours', vehicleId: 'v4', start: '2026-06-08', end: '2026-06-20', value: 2880, status: 'active' },
      { id: uid(), customer: 'Outback Expeditions', vehicleId: 'v3', start: '2026-06-15', end: '2026-06-22', value: 1365, status: 'confirmed' },
      { id: uid(), customer: 'GeoCore Drilling', vehicleId: 'v6', start: '2026-06-18', end: '2026-07-02', value: 2870, status: 'confirmed' },
      { id: uid(), customer: 'Reef & Ridge Tours', vehicleId: 'v1', start: '2026-06-25', end: '2026-06-29', value: 1140, status: 'pending' },
    ],
    mdActions: [
      { id: uid(), text: 'Approve brake service quote for Patrol Y62 — $1,450', meta: 'Maintenance · High', done: false },
      { id: uid(), text: 'Sign fleet insurance renewal before 30 Jun', meta: 'Compliance · High', done: false },
      { id: uid(), text: 'Review GeoCore Drilling long-hire contract terms', meta: 'Contracts · Medium', done: false },
      { id: uid(), text: 'Approve June payroll run', meta: 'Finance · Due 28 Jun', done: false },
      { id: uid(), text: 'Decide on 7th vehicle purchase — Hilux vs Ranger', meta: 'Strategy · Low', done: false },
    ],
    projects: [
      { id: uid(), client: 'Coastal Brewing Co', name: 'Brand refresh + socials package', value: 8500, stage: 'lead', due: '2026-06-26' },
      { id: uid(), client: 'NQ Physio Group', name: 'Google Ads management pitch', value: 2400, stage: 'lead', due: '2026-06-19' },
      { id: uid(), client: 'Harbour Real Estate', name: 'Monthly content retainer', value: 3200, stage: 'progress', due: '2026-06-30' },
      { id: uid(), client: 'TrailFit Gear', name: 'EOFY campaign — Meta + email', value: 5600, stage: 'progress', due: '2026-06-15' },
      { id: uid(), client: 'Cape Tours', name: 'Website rebuild + SEO', value: 7800, stage: 'progress', due: '2026-07-10' },
      { id: uid(), client: 'Solace Day Spa', name: 'Brand video — final cut', value: 3900, stage: 'review', due: '2026-06-12' },
      { id: uid(), client: 'Harbour Real Estate', name: 'May content batch', value: 3200, stage: 'done', due: '2026-05-30' },
      { id: uid(), client: 'NQ Physio Group', name: 'Landing page sprint', value: 1800, stage: 'done', due: '2026-05-22' },
    ],
    invoices: [
      { id: uid(), business: 'Agency', client: 'Solace Day Spa', amount: 1950, due: '2026-06-08', status: 'overdue' },
      { id: uid(), business: '4x4 Hire', client: 'Reef & Ridge Tours', amount: 980, due: '2026-06-14', status: 'outstanding' },
      { id: uid(), business: 'Agency', client: 'TrailFit Gear', amount: 2800, due: '2026-06-20', status: 'outstanding' },
      { id: uid(), business: '4x4 Hire', client: 'Apex Surveying', amount: 1540, due: '2026-06-26', status: 'outstanding' },
    ],
    // Monthly revenue history (Jan–Jun 2026). Trading column derived from trades.
    history: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      transport: [14200, 15800, 13400, 16900, 18200, 9870],
      agency: [9800, 11200, 12600, 10400, 13800, 8400],
    },
    monthRevenue: { transport: 9870, agency: 8400 },        // current month-to-date
    lastMonthRevenue: { transport: 18200, agency: 13800 },
  };
}

/* ---------- state ---------- */
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted — fall through to seed */ }
  const s = sampleData();
  localStorage.setItem(LS_KEY, JSON.stringify(s));
  return s;
}

function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

/* ---------- chart setup ---------- */
Chart.defaults.color = '#8b93a7';
Chart.defaults.borderColor = 'rgba(27, 33, 48, 0.8)';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 11.5;

const charts = {};
function makeChart(id, config) {
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($('#' + id), config);
}

const ACCENT = '#1b88ff';
const GREEN = '#22c55e';
const RED = '#ef4444';
const PURPLE = '#a855f7';

function gradient(ctx, color) {
  const g = ctx.createLinearGradient(0, 0, 0, 280);
  g.addColorStop(0, color + '33');
  g.addColorStop(1, color + '00');
  return g;
}

const tooltipStyle = {
  backgroundColor: '#111521',
  borderColor: '#263048',
  borderWidth: 1,
  titleColor: '#e8ecf4',
  bodyColor: '#8b93a7',
  padding: 12,
  cornerRadius: 9,
  displayColors: false,
};

/* ---------- derived figures ---------- */
function tradingPnl(filterMonth = null, market = null) {
  return state.trades
    .filter(t => (!filterMonth || t.date.startsWith(filterMonth)) && (!market || t.market === market))
    .reduce((s, t) => s + t.pnl, 0);
}

function tradingByMonth(monthPrefix) {
  return tradingPnl(monthPrefix);
}

function utilisation() {
  const total = state.vehicles.length;
  const hired = state.vehicles.filter(v => v.status === 'hired').length;
  return total ? Math.round((hired / total) * 100) : 0;
}

/* ============================================================
   RENDER — OVERVIEW
   ============================================================ */
function renderOverview() {
  const tm = thisMonth(), lm = lastMonth();
  const trade = tradingByMonth(tm);
  const tradeLast = tradingByMonth(lm);
  const trans = state.monthRevenue.transport;
  const agency = state.monthRevenue.agency;
  const total = trade + trans + agency;
  const lastTotal = tradeLast + state.lastMonthRevenue.transport + state.lastMonthRevenue.agency;

  $('#kpiTotalMonth').textContent = fmtMoney(total);
  const delta = lastTotal ? ((total - lastTotal) / Math.abs(lastTotal)) * 100 : 0;
  const dEl = $('#kpiTotalDelta');
  dEl.textContent = `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(1)}% vs last month (MTD)`;
  dEl.className = 'kpi-delta ' + (delta >= 0 ? 'up' : 'down');

  const tEl = $('#kpiTradingMonth');
  tEl.textContent = fmtSigned(trade);
  tEl.className = 'kpi-value ' + (trade >= 0 ? 'pos' : 'neg');

  $('#kpiTransportMonth').textContent = fmtMoney(trans);
  $('#kpiUtilSummary').textContent = `Utilisation ${utilisation()}% · ${state.vehicles.length} vehicles`;

  $('#kpiAgencyMonth').textContent = fmtMoney(agency);
  const pipeline = state.projects.filter(p => p.stage === 'lead').reduce((s, p) => s + p.value, 0);
  $('#kpiPipelineSummary').textContent = `Pipeline ${fmtMoney(pipeline)}`;

  // income trend chart — trading per month derived from trades
  const ctx = $('#chartIncome').getContext('2d');
  const year = tm.slice(0, 4);
  const tradeMonthly = state.history.labels.map((_, i) =>
    tradingByMonth(`${year}-${String(i + 1).padStart(2, '0')}`));

  makeChart('chartIncome', {
    type: 'line',
    data: {
      labels: state.history.labels,
      datasets: [
        { label: 'Trading', data: tradeMonthly, borderColor: ACCENT, backgroundColor: gradient(ctx, ACCENT), fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: ACCENT, borderWidth: 2.5 },
        { label: '4x4 Hire', data: state.history.transport, borderColor: GREEN, backgroundColor: 'transparent', fill: false, tension: 0.4, pointRadius: 3, pointBackgroundColor: GREEN, borderWidth: 2 },
        { label: 'Agency', data: state.history.agency, borderColor: PURPLE, backgroundColor: 'transparent', fill: false, tension: 0.4, pointRadius: 3, pointBackgroundColor: PURPLE, borderWidth: 2 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, callbacks: { label: c => ` ${c.dataset.label}: ${fmtMoney(c.parsed.y)}` } } },
      scales: {
        y: { grid: { color: 'rgba(27,33,48,0.6)' }, ticks: { callback: v => '$' + (v / 1000) + 'k' } },
        x: { grid: { display: false } },
      },
    },
  });

  // income split doughnut
  makeChart('chartSplit', {
    type: 'doughnut',
    data: {
      labels: ['Trading', '4x4 Hire', 'Agency'],
      datasets: [{
        data: [Math.max(trade, 0), trans, agency],
        backgroundColor: [ACCENT, GREEN, PURPLE],
        borderColor: '#0d1016',
        borderWidth: 3,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '68%',
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, padding: 14, usePointStyle: true } },
        tooltip: { ...tooltipStyle, callbacks: { label: c => ` ${fmtMoney(c.parsed)}` } },
      },
    },
  });

  // action centre — aggregate from everywhere
  const items = [];
  state.mdActions.filter(a => !a.done).slice(0, 3).forEach(a =>
    items.push({ text: a.text, meta: '4x4 Hire · ' + a.meta, type: 'transport' }));
  state.invoices.filter(i => i.status === 'overdue').forEach(i =>
    items.push({ text: `Chase overdue invoice — ${i.client} ${fmtMoney(i.amount)}`, meta: `${i.business} · was due ${fmtDate(i.due)}`, type: 'invoice' }));
  state.projects.filter(p => p.stage !== 'done' && daysBetween(todayISO(), p.due) <= 7 && daysBetween(todayISO(), p.due) >= 0).forEach(p =>
    items.push({ text: `${p.name} due ${fmtDate(p.due)}`, meta: `Agency · ${p.client}`, type: 'agency' }));
  state.projects.filter(p => p.stage === 'review').forEach(p =>
    items.push({ text: `Awaiting client sign-off — ${p.name}`, meta: `Agency · ${p.client}`, type: 'agency' }));

  $('#actionCount').textContent = items.length;
  $('#actionCentre').innerHTML = items.length
    ? items.map(i => `
        <div class="action-item">
          <div class="action-body">
            <div class="action-text">${esc(i.text)}</div>
            <div class="action-meta">${esc(i.meta)}</div>
          </div>
        </div>`).join('')
    : '<div class="empty-note">Nothing needs your attention. Enjoy it.</div>';

  // money owed
  const owed = state.invoices.filter(i => i.status !== 'paid');
  $('#owedList').innerHTML = owed.length
    ? owed.map(i => `
        <div class="mini-row">
          <div>
            <div class="mini-main">${esc(i.client)}</div>
            <div class="mini-sub">${esc(i.business)} · due ${fmtDate(i.due)}</div>
          </div>
          <div style="text-align:right">
            <div class="mini-val">${fmtMoney(i.amount)}</div>
            ${i.status === 'overdue' ? '<span class="pill pill-red">Overdue</span>' : '<span class="pill pill-grey">Open</span>'}
          </div>
        </div>`).join('')
    : '<div class="empty-note">All invoices paid 🎉</div>';

  // this week
  const week = [];
  state.bookings.filter(b => {
    const dStart = daysBetween(todayISO(), b.start), dEnd = daysBetween(todayISO(), b.end);
    return (dStart >= 0 && dStart <= 7) || (dEnd >= 0 && dEnd <= 7);
  }).forEach(b => {
    const v = state.vehicles.find(x => x.id === b.vehicleId);
    const dStart = daysBetween(todayISO(), b.start);
    week.push({
      main: `${dStart >= 0 && dStart <= 7 ? 'Pick-up' : 'Return'} — ${b.customer}`,
      sub: `${v ? v.name : 'Vehicle'} · ${dStart >= 0 && dStart <= 7 ? fmtDate(b.start) : fmtDate(b.end)}`,
      val: fmtMoney(b.value),
    });
  });
  state.projects.filter(p => p.stage !== 'done' && daysBetween(todayISO(), p.due) >= 0 && daysBetween(todayISO(), p.due) <= 7)
    .forEach(p => week.push({ main: `Deliver — ${p.name}`, sub: `${p.client} · ${fmtDate(p.due)}`, val: fmtMoney(p.value) }));

  $('#weekList').innerHTML = week.length
    ? week.map(w => `
        <div class="mini-row">
          <div>
            <div class="mini-main">${esc(w.main)}</div>
            <div class="mini-sub">${esc(w.sub)}</div>
          </div>
          <div class="mini-val">${w.val}</div>
        </div>`).join('')
    : '<div class="empty-note">Clear week ahead.</div>';
}

/* ============================================================
   RENDER — TRADING
   ============================================================ */
let equityMarket = 'all';

function renderTrading() {
  const trades = [...state.trades].sort((a, b) => a.date.localeCompare(b.date));
  const total = trades.reduce((s, t) => s + t.pnl, 0);
  const monthPnl = tradingByMonth(thisMonth());
  const wins = trades.filter(t => t.pnl > 0);
  const losses = trades.filter(t => t.pnl < 0);
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));

  const el = $('#tKpiTotal');
  el.textContent = fmtSigned(total);
  el.className = 'kpi-value ' + (total >= 0 ? 'pos' : 'neg');

  const mEl = $('#tKpiMonth');
  mEl.textContent = `${fmtSigned(monthPnl)} this month`;
  mEl.className = 'kpi-delta ' + (monthPnl >= 0 ? 'up' : 'down');

  $('#tKpiWinRate').textContent = trades.length ? Math.round((wins.length / trades.length) * 100) + '%' : '—';
  $('#tKpiWL').textContent = `${wins.length}W / ${losses.length}L · ${trades.length} trades`;
  $('#tKpiPF').textContent = grossLoss ? (grossWin / grossLoss).toFixed(2) : '∞';

  const best = trades.reduce((a, b) => (b.pnl > (a?.pnl ?? -Infinity) ? b : a), null);
  const worst = trades.reduce((a, b) => (b.pnl < (a?.pnl ?? Infinity) ? b : a), null);
  $('#tKpiBest').innerHTML = best ? `<span class="pos">${fmtSigned(best.pnl)}</span> <span style="font-size:13px;color:var(--text-faint)">${esc(best.symbol)}</span>` : '—';
  $('#tKpiWorst').textContent = worst ? `Worst: ${fmtSigned(worst.pnl)} ${worst.symbol}` : '—';

  // equity curve
  const filtered = trades.filter(t => equityMarket === 'all' || t.market === equityMarket);
  let cum = 0;
  const points = filtered.map(t => { cum += t.pnl; return cum; });
  const labels = filtered.map(t => fmtDate(t.date));
  const ctx = $('#chartEquity').getContext('2d');

  makeChart('chartEquity', {
    type: 'line',
    data: {
      labels: ['Start', ...labels],
      datasets: [{
        label: 'Equity',
        data: [0, ...points],
        borderColor: ACCENT,
        backgroundColor: gradient(ctx, ACCENT),
        fill: true, tension: 0.35,
        pointRadius: 2.5, pointBackgroundColor: ACCENT,
        borderWidth: 2.5,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, callbacks: { label: c => ` Cumulative: ${fmtSigned(c.parsed.y)}` } } },
      scales: {
        y: { grid: { color: 'rgba(27,33,48,0.6)' }, ticks: { callback: v => fmtMoney(v) } },
        x: { grid: { display: false }, ticks: { maxTicksLimit: 9 } },
      },
    },
  });

  // P&L by market — this month
  const fxM = tradingPnl(thisMonth(), 'FX');
  const stM = tradingPnl(thisMonth(), 'Stock');
  makeChart('chartMarket', {
    type: 'bar',
    data: {
      labels: ['FX', 'Stocks'],
      datasets: [{
        data: [fxM, stM],
        backgroundColor: [fxM >= 0 ? ACCENT : RED, stM >= 0 ? GREEN : RED],
        borderRadius: 8,
        maxBarThickness: 64,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, callbacks: { label: c => ` ${fmtSigned(c.parsed.y)}` } } },
      scales: {
        y: { grid: { color: 'rgba(27,33,48,0.6)' }, ticks: { callback: v => fmtMoney(v) } },
        x: { grid: { display: false } },
      },
    },
  });

  const fxAll = tradingPnl(null, 'FX'), stAll = tradingPnl(null, 'Stock');
  $('#marketStats').innerHTML = `
    <div class="split-row"><span>FX · all time</span><span class="${fxAll >= 0 ? 'pos' : 'neg'}">${fmtSigned(fxAll)}</span></div>
    <div class="split-row"><span>Stocks · all time</span><span class="${stAll >= 0 ? 'pos' : 'neg'}">${fmtSigned(stAll)}</span></div>`;

  // journal table — newest first
  const rows = [...trades].reverse().map(t => `
    <tr>
      <td>${fmtDate(t.date)}</td>
      <td><span class="pill ${t.market === 'FX' ? 'pill-blue' : 'pill-green'}">${t.market}</span></td>
      <td style="font-family:var(--mono);font-size:12px">${esc(t.symbol)}</td>
      <td>${esc(t.direction)}</td>
      <td class="td-money ${t.pnl >= 0 ? 'pos' : 'neg'}">${fmtSigned(t.pnl, 0)}</td>
      <td class="td-notes">${esc(t.notes)}</td>
      <td><button class="row-del" data-del-trade="${t.id}" title="Delete">&times;</button></td>
    </tr>`).join('');
  $('#tradesTable tbody').innerHTML = rows || '<tr><td colspan="7" class="empty-note">No trades yet — log your first one.</td></tr>';

  $$('[data-del-trade]').forEach(b => b.onclick = () => {
    state.trades = state.trades.filter(t => t.id !== b.dataset.delTrade);
    save(); renderTrading(); renderOverview(); toast('Trade deleted');
  });
}

/* ============================================================
   RENDER — TRANSPORT
   ============================================================ */
const STATUS_CYCLE = { available: 'hired', hired: 'maintenance', maintenance: 'available' };
const STATUS_LABEL = { available: 'Available', hired: 'On Hire', maintenance: 'In Workshop' };
const STATUS_PILL = { available: 'pill-blue', hired: 'pill-green', maintenance: 'pill-amber' };

function renderTransport() {
  const rev = state.monthRevenue.transport;
  const lastRev = state.lastMonthRevenue.transport;
  $('#vKpiRevenue').textContent = fmtMoney(rev);
  const delta = lastRev ? ((rev - lastRev) / lastRev) * 100 : 0;
  const dEl = $('#vKpiDelta');
  dEl.textContent = `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(1)}% vs last month (MTD)`;
  dEl.className = 'kpi-delta ' + (delta >= 0 ? 'up' : 'down');

  const util = utilisation();
  const hired = state.vehicles.filter(v => v.status === 'hired').length;
  const maint = state.vehicles.filter(v => v.status === 'maintenance').length;
  $('#vKpiUtil').textContent = util + '%';
  $('#vKpiUtilDetail').textContent = `${hired} on hire · ${maint} in workshop · ${state.vehicles.length} total`;

  const upcoming = state.bookings.filter(b => {
    const d = daysBetween(todayISO(), b.start);
    return d >= 0 && d <= 14;
  });
  $('#vKpiBookings').textContent = upcoming.length;
  $('#vKpiBookingValue').textContent = fmtMoney(upcoming.reduce((s, b) => s + b.value, 0)) + ' booked value';

  const openActions = state.mdActions.filter(a => !a.done).length;
  $('#vKpiActions').textContent = openActions;
  const badge = $('#badgeTransport');
  badge.textContent = openActions;
  badge.classList.toggle('show', openActions > 0);

  // fleet
  $('#fleetGrid').innerHTML = state.vehicles.map(v => `
    <div class="fleet-card s-${v.status}">
      <div class="fleet-top">
        <div>
          <div class="fleet-name">${esc(v.name)}</div>
          <div class="fleet-rego">${esc(v.rego)}</div>
        </div>
        <span class="pill ${STATUS_PILL[v.status]}">${STATUS_LABEL[v.status]}</span>
      </div>
      <div class="fleet-detail">${esc(v.note)}<br><span class="fleet-rate">${fmtMoney(v.dayRate)}/day</span></div>
      <button class="fleet-cycle" data-cycle="${v.id}">Set ${STATUS_LABEL[STATUS_CYCLE[v.status]]} →</button>
    </div>`).join('');

  $$('[data-cycle]').forEach(b => b.onclick = () => {
    const v = state.vehicles.find(x => x.id === b.dataset.cycle);
    v.status = STATUS_CYCLE[v.status];
    save(); renderTransport(); renderOverview();
    toast(`${v.name} → ${STATUS_LABEL[v.status]}`);
  });

  // MD decisions
  $('#mdActions').innerHTML = state.mdActions.length
    ? state.mdActions.map(a => `
        <div class="action-item ${a.done ? 'done' : ''}">
          <button class="action-check" data-toggle-action="${a.id}" title="Mark done"></button>
          <div class="action-body">
            <div class="action-text">${esc(a.text)}</div>
            <div class="action-meta">${esc(a.meta)}</div>
          </div>
          <button class="action-del" data-del-action="${a.id}">&times;</button>
        </div>`).join('')
    : '<div class="empty-note">No open decisions.</div>';

  $$('[data-toggle-action]').forEach(b => b.onclick = () => {
    const a = state.mdActions.find(x => x.id === b.dataset.toggleAction);
    a.done = !a.done;
    save(); renderTransport(); renderOverview();
  });
  $$('[data-del-action]').forEach(b => b.onclick = () => {
    state.mdActions = state.mdActions.filter(x => x.id !== b.dataset.delAction);
    save(); renderTransport(); renderOverview();
  });

  // bookings table — soonest first
  const sorted = [...state.bookings].sort((a, b) => a.start.localeCompare(b.start));
  const pillFor = s => s === 'active' ? 'pill-green' : s === 'confirmed' ? 'pill-blue' : 'pill-amber';
  $('#bookingsTable tbody').innerHTML = sorted.length
    ? sorted.map(b => {
        const v = state.vehicles.find(x => x.id === b.vehicleId);
        return `
          <tr>
            <td style="font-weight:600">${esc(b.customer)}</td>
            <td>${esc(v ? v.name : '—')}</td>
            <td>${fmtDate(b.start)}</td>
            <td>${fmtDate(b.end)}</td>
            <td class="td-money">${fmtMoney(b.value)}</td>
            <td><span class="pill ${pillFor(b.status)}">${b.status[0].toUpperCase() + b.status.slice(1)}</span></td>
            <td><button class="row-del" data-del-booking="${b.id}" title="Delete">&times;</button></td>
          </tr>`;
      }).join('')
    : '<tr><td colspan="7" class="empty-note">No bookings yet.</td></tr>';

  $$('[data-del-booking]').forEach(b => b.onclick = () => {
    state.bookings = state.bookings.filter(x => x.id !== b.dataset.delBooking);
    save(); renderTransport(); renderOverview(); toast('Booking removed');
  });
}

/* ============================================================
   RENDER — AGENCY
   ============================================================ */
const STAGE_ORDER = ['lead', 'progress', 'review', 'done'];
const STAGE_NAMES = { lead: 'Leads', progress: 'In Progress', review: 'Client Review', done: 'Completed' };

function renderAgency() {
  const rev = state.monthRevenue.agency;
  const lastRev = state.lastMonthRevenue.agency;
  $('#aKpiRevenue').textContent = fmtMoney(rev);
  const delta = lastRev ? ((rev - lastRev) / lastRev) * 100 : 0;
  const dEl = $('#aKpiDelta');
  dEl.textContent = `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(1)}% vs last month (MTD)`;
  dEl.className = 'kpi-delta ' + (delta >= 0 ? 'up' : 'down');

  const leads = state.projects.filter(p => p.stage === 'lead');
  $('#aKpiPipeline').textContent = fmtMoney(leads.reduce((s, p) => s + p.value, 0));
  $('#aKpiLeads').textContent = `${leads.length} open lead${leads.length === 1 ? '' : 's'}`;

  const active = state.projects.filter(p => p.stage === 'progress');
  const review = state.projects.filter(p => p.stage === 'review');
  $('#aKpiActive').textContent = active.length;
  $('#aKpiReview').textContent = `${review.length} awaiting client review`;

  const dueSoon = state.projects.filter(p => p.stage !== 'done' && daysBetween(todayISO(), p.due) >= 0 && daysBetween(todayISO(), p.due) <= 7);
  $('#aKpiDue').textContent = dueSoon.length;

  const badge = $('#badgeAgency');
  badge.textContent = dueSoon.length;
  badge.classList.toggle('show', dueSoon.length > 0);

  // kanban
  $$('.kanban-col').forEach(col => {
    const stage = col.dataset.stage;
    const items = state.projects.filter(p => p.stage === stage);
    col.querySelector('.kanban-count').textContent = items.length;
    col.querySelector('.kanban-value').textContent = fmtMoney(items.reduce((s, p) => s + p.value, 0));
    col.querySelector('.kanban-cards').innerHTML = items.map(p => {
      const d = daysBetween(todayISO(), p.due);
      const dueClass = p.stage === 'done' ? '' : d < 0 ? 'overdue' : d <= 5 ? 'soon' : '';
      const si = STAGE_ORDER.indexOf(p.stage);
      return `
        <div class="kanban-card" draggable="true" data-project="${p.id}">
          <button class="kc-del" data-del-project="${p.id}">&times;</button>
          <div class="kc-client">${esc(p.client)}</div>
          <div class="kc-name">${esc(p.name)}</div>
          <div class="kc-foot">
            <span class="kc-due ${dueClass}">${d < 0 && p.stage !== 'done' ? 'Overdue · ' : 'Due '}${fmtDate(p.due)}</span>
            <span class="kc-value">${fmtMoney(p.value)}</span>
          </div>
          <div class="kc-move">
            <button class="kc-arrow" data-move="${p.id}|-1" ${si === 0 ? 'disabled' : ''}>&lsaquo; Back</button>
            <button class="kc-arrow" data-move="${p.id}|1" ${si === STAGE_ORDER.length - 1 ? 'disabled' : ''}>Next &rsaquo;</button>
          </div>
        </div>`;
    }).join('');
  });

  // drag and drop
  $$('.kanban-card').forEach(card => {
    card.addEventListener('dragstart', e => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', card.dataset.project);
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
  });

  $$('.kanban-col').forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', e => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      const p = state.projects.find(x => x.id === id);
      if (p && p.stage !== col.dataset.stage) {
        p.stage = col.dataset.stage;
        save(); renderAgency(); renderOverview();
        toast(`"${p.name}" moved`);
      }
    });
  });

  $$('[data-del-project]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    state.projects = state.projects.filter(x => x.id !== b.dataset.delProject);
    save(); renderAgency(); renderOverview(); toast('Project deleted');
  });

  // touch fallback: move card a stage left/right
  $$('[data-move]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const [id, dir] = b.dataset.move.split('|');
    const p = state.projects.find(x => x.id === id);
    const i = STAGE_ORDER.indexOf(p.stage) + Number(dir);
    if (!p || i < 0 || i >= STAGE_ORDER.length) return;
    p.stage = STAGE_ORDER[i];
    save(); renderAgency(); renderOverview();
    toast(`"${p.name}" → ${STAGE_NAMES[p.stage]}`);
  });
}

/* ============================================================
   MODALS
   ============================================================ */
const overlay = $('#modalOverlay');

function openModal(title, bodyHTML, onSubmit) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHTML;
  overlay.classList.add('open');
  const form = $('#modalBody form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      onSubmit(new FormData(form));
    });
    const first = form.querySelector('input, select');
    if (first) setTimeout(() => first.focus(), 60);
  }
}

function closeModal() { overlay.classList.remove('open'); }
$('#modalClose').onclick = closeModal;
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function tradeModal() {
  openModal('Log Trade', `
    <form class="form">
      <div class="form-row">
        <div class="form-group"><label>Date</label><input type="date" name="date" value="${todayISO()}" required></div>
        <div class="form-group"><label>Market</label>
          <select name="market"><option>FX</option><option>Stock</option></select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Symbol</label><input name="symbol" placeholder="AUDUSD / WBT.AU" required></div>
        <div class="form-group"><label>Direction</label>
          <select name="direction"><option>Long</option><option>Short</option></select>
        </div>
      </div>
      <div class="form-group"><label>P&amp;L (AUD — negative for a loss)</label><input type="number" step="0.01" name="pnl" placeholder="e.g. 450 or -200" required></div>
      <div class="form-group"><label>Notes</label><textarea name="notes" placeholder="Setup, reasoning, lesson…"></textarea></div>
      <button class="btn btn-primary form-submit">Save Trade</button>
    </form>`,
    fd => {
      state.trades.push({
        id: uid(),
        date: fd.get('date'),
        market: fd.get('market'),
        symbol: fd.get('symbol').toUpperCase().trim(),
        direction: fd.get('direction'),
        pnl: parseFloat(fd.get('pnl')),
        notes: fd.get('notes').trim(),
      });
      save(); closeModal(); renderTrading(); renderOverview();
      toast('Trade logged');
    });
}

function bookingModal() {
  const opts = state.vehicles.map(v => `<option value="${v.id}">${esc(v.name)} (${esc(v.rego)})</option>`).join('');
  openModal('New Booking', `
    <form class="form">
      <div class="form-group"><label>Customer</label><input name="customer" placeholder="Company or person" required></div>
      <div class="form-group"><label>Vehicle</label><select name="vehicleId">${opts}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Pick-up</label><input type="date" name="start" value="${todayISO()}" required></div>
        <div class="form-group"><label>Return</label><input type="date" name="end" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Value (AUD)</label><input type="number" name="value" min="0" required></div>
        <div class="form-group"><label>Status</label>
          <select name="status"><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="active">Active</option></select>
        </div>
      </div>
      <button class="btn btn-primary form-submit">Save Booking</button>
    </form>`,
    fd => {
      state.bookings.push({
        id: uid(),
        customer: fd.get('customer').trim(),
        vehicleId: fd.get('vehicleId'),
        start: fd.get('start'),
        end: fd.get('end'),
        value: parseFloat(fd.get('value')),
        status: fd.get('status'),
      });
      save(); closeModal(); renderTransport(); renderOverview();
      toast('Booking added');
    });
}

function projectModal() {
  openModal('New Project', `
    <form class="form">
      <div class="form-group"><label>Client</label><input name="client" required></div>
      <div class="form-group"><label>Project</label><input name="name" placeholder="What are you delivering?" required></div>
      <div class="form-row">
        <div class="form-group"><label>Value (AUD)</label><input type="number" name="value" min="0" required></div>
        <div class="form-group"><label>Due Date</label><input type="date" name="due" required></div>
      </div>
      <div class="form-group"><label>Stage</label>
        <select name="stage">
          <option value="lead">Lead</option>
          <option value="progress">In Progress</option>
          <option value="review">Client Review</option>
        </select>
      </div>
      <button class="btn btn-primary form-submit">Save Project</button>
    </form>`,
    fd => {
      state.projects.push({
        id: uid(),
        client: fd.get('client').trim(),
        name: fd.get('name').trim(),
        value: parseFloat(fd.get('value')),
        due: fd.get('due'),
        stage: fd.get('stage'),
      });
      save(); closeModal(); renderAgency(); renderOverview();
      toast('Project added');
    });
}

function vehicleModal() {
  openModal('Add Vehicle', `
    <form class="form">
      <div class="form-group"><label>Vehicle</label><input name="name" placeholder="e.g. LandCruiser 300 Series" required></div>
      <div class="form-row">
        <div class="form-group"><label>Rego / ID</label><input name="rego" placeholder="4X4-007" required></div>
        <div class="form-group"><label>Day Rate (AUD)</label><input type="number" name="dayRate" min="0" required></div>
      </div>
      <div class="form-group"><label>Note</label><input name="note" placeholder="Condition, location…"></div>
      <button class="btn btn-primary form-submit">Add Vehicle</button>
    </form>`,
    fd => {
      state.vehicles.push({
        id: uid(),
        name: fd.get('name').trim(),
        rego: fd.get('rego').trim().toUpperCase(),
        dayRate: parseFloat(fd.get('dayRate')),
        note: fd.get('note').trim() || 'Ready for hire',
        status: 'available',
      });
      save(); closeModal(); renderTransport(); renderOverview();
      toast('Vehicle added to fleet');
    });
}

function actionModal() {
  openModal('Add MD Decision', `
    <form class="form">
      <div class="form-group"><label>What needs your attention?</label><input name="text" required></div>
      <div class="form-group"><label>Category / Priority</label><input name="meta" placeholder="e.g. Finance · High"></div>
      <button class="btn btn-primary form-submit">Add</button>
    </form>`,
    fd => {
      state.mdActions.unshift({
        id: uid(),
        text: fd.get('text').trim(),
        meta: fd.get('meta').trim() || 'General',
        done: false,
      });
      save(); closeModal(); renderTransport(); renderOverview();
      toast('Added to your decisions list');
    });
}

/* ============================================================
   TOASTS
   ============================================================ */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastStack').appendChild(el);
  setTimeout(() => el.classList.add('fade-out'), 2200);
  setTimeout(() => el.remove(), 2600);
}

/* ============================================================
   NAVIGATION
   ============================================================ */
const TAB_TITLES = {
  overview: 'Overview',
  trading: 'Trading — FX & Stocks',
  transport: '4x4 Hire — MD View',
  agency: 'Marketing Agency',
  settings: 'Settings & Data',
};

function switchTab(tab) {
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
  $$('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + tab));
  $('#pageTitle').textContent = TAB_TITLES[tab];
  // re-render the visible tab so charts size correctly
  if (tab === 'overview') renderOverview();
  if (tab === 'trading') renderTrading();
  if (tab === 'transport') renderTransport();
  if (tab === 'agency') renderAgency();
}

$$('.nav-item').forEach(n => n.onclick = () => switchTab(n.dataset.tab));

/* ============================================================
   WIRE UP
   ============================================================ */
$('#btnQuickTrade').onclick = tradeModal;
$('#btnQuickBooking').onclick = bookingModal;
$('#btnQuickProject').onclick = projectModal;
$('#btnAddTrade').onclick = tradeModal;
$('#btnAddBooking').onclick = bookingModal;
$('#btnAddProject').onclick = projectModal;
$('#btnAddVehicle').onclick = vehicleModal;
$('#btnAddAction').onclick = actionModal;

$('#equityFilter').addEventListener('click', e => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  equityMarket = btn.dataset.market;
  $$('#equityFilter .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
  renderTrading();
});

/* settings */
$('#btnExport').onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `command-centre-backup-${todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Backup downloaded');
};

$('#importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data.trades || !data.vehicles || !data.projects) throw new Error('bad shape');
      state = data;
      save(); renderAll();
      toast('Backup restored');
    } catch {
      toast('Import failed — not a valid backup file');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

$('#btnClearData').onclick = () => {
  if (!confirm('Clear ALL data and start fresh? Export a backup first if you want to keep anything.')) return;
  state = sampleData();
  state.trades = [];
  state.bookings = [];
  state.projects = [];
  state.mdActions = [];
  state.invoices = [];
  state.history.transport = [0, 0, 0, 0, 0, 0];
  state.history.agency = [0, 0, 0, 0, 0, 0];
  state.monthRevenue = { transport: 0, agency: 0 };
  state.lastMonthRevenue = { transport: 0, agency: 0 };
  save(); renderAll();
  toast('Cleared — ready for your real data');
};

$('#btnReseed').onclick = () => {
  if (!confirm('Replace current data with the sample data set?')) return;
  state = sampleData();
  save(); renderAll();
  toast('Sample data restored');
};

/* ---------- boot ---------- */
function renderAll() {
  renderOverview();
  renderTrading();
  renderTransport();
  renderAgency();
}

$('#topbarDate').textContent = new Date().toLocaleDateString('en-AU', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

/* ============================================================
   LOCK SCREEN
   The PIN hash lives in config.js and is checked client-side —
   it deters casual visitors; real data never leaves this browser.
   ============================================================ */
const LOCK_ON = typeof LOCK_CONFIG !== 'undefined' && LOCK_CONFIG.enabled;
let lockBuf = '';
let cooldownTimer = null;

async function sha256(str) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const deviceTrusted = () => Date.now() < (+localStorage.getItem('cc.trustUntil') || 0);
const lockActive = () => LOCK_ON && !sessionStorage.getItem('cc.unlocked') && !deviceTrusted();

function lockFails() {
  try { return JSON.parse(localStorage.getItem('cc.lockFails')) || { n: 0, until: 0 }; }
  catch { return { n: 0, until: 0 }; }
}

function lockMsg(text, isError) {
  const el = $('#lockMsg');
  el.textContent = text;
  el.classList.toggle('error', !!isError);
}

function renderLockDots() {
  $('#lockDots').innerHTML = Array.from({ length: LOCK_CONFIG.pinLen }, (_, i) =>
    `<i class="${i < lockBuf.length ? 'on' : ''}"></i>`).join('');
}

function checkCooldown() {
  const left = Math.ceil((lockFails().until - Date.now()) / 1000);
  if (left > 0) {
    lockMsg(`Too many attempts — try again in ${left}s`, true);
    if (!cooldownTimer) cooldownTimer = setInterval(() => {
      if (!checkCooldown()) {
        clearInterval(cooldownTimer); cooldownTimer = null;
        lockMsg('Enter your PIN');
      }
    }, 1000);
    return true;
  }
  return false;
}

async function submitPin() {
  if (checkCooldown()) { lockBuf = ''; renderLockDots(); return; }
  const hash = await sha256(LOCK_CONFIG.salt + lockBuf);
  lockBuf = '';
  if (hash === LOCK_CONFIG.pinHash) {
    localStorage.removeItem('cc.lockFails');
    sessionStorage.setItem('cc.unlocked', '1');
    if ($('#lockRemember').checked) {
      localStorage.setItem('cc.trustUntil', String(Date.now() + 30 * 86400000));
    }
    $('#lockScreen').hidden = true;
    document.body.classList.remove('locked');
    renderAll();
  } else {
    const f = lockFails();
    f.n += 1;
    if (f.n >= 5) { f.until = Date.now() + 30000; f.n = 0; }
    localStorage.setItem('cc.lockFails', JSON.stringify(f));
    renderLockDots();
    const dots = $('#lockDots');
    dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake');
    if (!checkCooldown()) lockMsg('Wrong PIN — try again', true);
  }
}

function lockKey(k) {
  if (k === 'back') { lockBuf = lockBuf.slice(0, -1); renderLockDots(); return; }
  if (k === 'ok') { if (lockBuf.length >= 4) submitPin(); return; }
  if (/^\d$/.test(k) && lockBuf.length < LOCK_CONFIG.pinLen) {
    lockBuf += k;
    renderLockDots();
    if (lockBuf.length === LOCK_CONFIG.pinLen) submitPin();
  }
}

function showLock() {
  document.body.classList.add('locked');
  $('#lockScreen').hidden = false;
  lockMsg('Enter your PIN');
  renderLockDots();
  checkCooldown();
}

function lockNow() {
  sessionStorage.removeItem('cc.unlocked');
  localStorage.removeItem('cc.trustUntil');
  lockBuf = '';
  showLock();
}

$('#lockPad').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) lockKey(b.dataset.key);
});

document.addEventListener('keydown', e => {
  if (!document.body.classList.contains('locked')) return;
  if (e.key >= '0' && e.key <= '9') lockKey(e.key);
  else if (e.key === 'Backspace') lockKey('back');
  else if (e.key === 'Enter') lockKey('ok');
});

$('#navLock').onclick = lockNow;
$('#btnLockNow').onclick = lockNow;
$('#btnForgetDevice').onclick = () => {
  localStorage.removeItem('cc.trustUntil');
  toast('Device forgotten — PIN required on next visit');
};
if (!LOCK_ON) $('#navLock').style.display = 'none';

/* ---------- boot ---------- */
if (lockActive()) showLock();
else renderAll();
