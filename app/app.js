// Dompet Prasetyo — logika aplikasi (tanpa library, tanpa network).
// Data tersimpan di localStorage kunci 'dompet-prasetyo-v1'; seed dari data.js.
(function () {
  'use strict';
  var KEY = 'dompet-prasetyo-v1';
  var seed = window.PRASETYO_SEED;
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.transactions) return s; }
    } catch (e) {}
    return JSON.parse(JSON.stringify(seed));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var CAT_NAMES = { gaji: 'Gaji', jualan: 'Jualan Online', pasar: 'Belanja Pasar & Dapur', listrik: 'Listrik & Air', sekolah: 'Sekolah Anak', transport: 'Transport & Bensin', makan: 'Makan di Luar', arisan: 'Arisan & Sosial', hiburan: 'Hiburan & Langganan', sehat: 'Kesehatan', lain: 'Lainnya' };
  var IN_CATS = ['gaji', 'jualan', 'lain'];
  var OUT_CATS = ['pasar', 'listrik', 'sekolah', 'transport', 'makan', 'arisan', 'hiburan', 'sehat', 'lain'];

  function rp(n) { return 'Rp' + Number(n).toLocaleString('id-ID'); }
  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.getDate() + ' ' + ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][d.getMonth()] + ' ' + d.getFullYear();
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function totals() {
    var income = 0, expense = 0;
    state.transactions.forEach(function (t) { if (t.type === 'in') income += t.amount; else expense += t.amount; });
    return { income: income, expense: expense, saved: state.savingsTarget, left: income - expense - state.savingsTarget };
  }
  function spentByCat() {
    var m = {};
    state.budgets.forEach(function (b) { m[b.id] = 0; });
    state.transactions.forEach(function (t) { if (t.type === 'out' && m[t.cat] !== undefined) m[t.cat] += t.amount; });
    return m;
  }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function barClass(p) { return p >= 100 ? 'over' : p >= 85 ? 'warn' : ''; }

  var root = document.getElementById('page');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));

  function setActive(route) {
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + route); });
  }
  function route() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/');
    var page = parts[0] || '';
    setActive('/' + page);
    if (page === 'transaksi') renderTransaksi();
    else if (page === 'anggaran') renderAnggaran();
    else if (page === 'tujuan') renderTujuan();
    else if (page === 'tagihan') renderTagihan();
    else if (page === 'laporan') renderLaporan();
    else renderDashboard();
    window.scrollTo(0, 0);
  }

  // ---------- Dashboard ----------
  function renderDashboard() {
    var t = totals(), spent = spentByCat();
    var totalBudget = state.budgets.reduce(function (s, b) { return s + b.budget; }, 0);
    var totalSpent = state.budgets.reduce(function (s, b) { return s + spent[b.id]; }, 0);
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var unpaidSum = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    var soon = unpaid.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 3);
    var recent = state.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).slice(0, 6);
    var budgetRows = state.budgets.map(function (b) {
      var s = spent[b.id], p = pct(s, b.budget);
      return '<div class="brow"><div class="brow-top"><span>' + b.icon + ' ' + esc(b.name) + '</span><span><b>' + rp(s) + '</b> / ' + rp(b.budget) + '</span></div>' +
        '<div class="bar"><i class="' + barClass(p) + '" style="width:' + Math.min(p, 100) + '%;background:' + b.color + '"></i></div>' +
        '<div class="brow-sub">' + p + '% terpakai' + (p >= 100 ? ' — <b class="txt-over">melebihi anggaran!</b>' : p >= 85 ? ' — <b class="txt-warn">hampir habis</b>' : ' — sisa ' + rp(b.budget - s)) + '</div></div>';
    }).join('');
    var goalRows = state.goals.slice(0, 3).map(function (g) {
      var p = pct(g.saved, g.target);
      return '<div class="goal-mini"><div class="goal-mini-top"><b>' + esc(g.name) + '</b><span>' + p + '%</span></div>' +
        '<div class="bar"><i style="width:' + Math.min(p, 100) + '%;background:' + g.color + '"></i></div>' +
        '<div class="muted">' + rp(g.saved) + ' dari ' + rp(g.target) + '</div></div>';
    }).join('');
    root.innerHTML =
      '<section class="hero"><div><p class="eyebrow">NOVEMBER 2026 &middot; BINTARO, TANGERANG SELATAN</p>' +
      '<h1>Halo, Keluarga Prasetyo 👋</h1>' +
      '<p class="lede">Budi &amp; Sari, Nadia (12) &amp; Rizky (8). Bulan ini uang masuk <b>' + rp(t.income) + '</b>, ' +
      'keluar <b>' + rp(t.expense) + '</b>. Sisa setelah tabungan: <b class="txt-ok">' + rp(t.left) + '</b> — aman untuk 3 hari terakhir bulan ini.</p></div>' +
      '<div class="hero-card"><div class="muted">SISA UANG BULAN INI</div><div class="hero-num">' + rp(t.left) + '</div>' +
      '<div class="muted">dari pemasukan ' + rp(t.income) + '</div>' +
      '<a class="btn btn-light" href="#/transaksi">+ Catat Transaksi</a></div></section>' +
      '<section class="cards4">' +
      card('💰', 'Pemasukan', rp(t.income), 'Gaji Budi Rp8,5 jt + jualan Sari Rp3,2 jt + lembur Rp750 rb') +
      card('🛒', 'Pengeluaran', rp(t.expense), pct(t.expense, t.income) + '% dari pemasukan &middot; bulan lalu Rp7.120.000') +
      card('🐖', 'Tabungan', rp(t.saved), 'Target Rp2 jt/bulan &middot; sudah dipindah ke BCA 27 Nov') +
      card('🧾', 'Tagihan Belum Lunas', rp(unpaidSum), unpaid.length + ' tagihan menunggu &middot; paling dekat cicilan motor 28 Nov') +
      '</section>' +
      '<section class="grid2"><div class="panel"><div class="panel-head"><h2>Anggaran November</h2><a href="#/anggaran">Lihat semua &rarr;</a></div>' +
      '<div class="panel-sum">Terpakai <b>' + rp(totalSpent) + '</b> dari <b>' + rp(totalBudget) + '</b> (' + pct(totalSpent, totalBudget) + '%)</div>' + budgetRows + '</div>' +
      '<div class="stack"><div class="panel"><div class="panel-head"><h2>Transaksi Terakhir</h2><a href="#/transaksi">Semua &rarr;</a></div>' +
      recent.map(txRow).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Tagihan Terdekat</h2><a href="#/tagihan">Semua &rarr;</a></div>' +
      soon.map(function (b) { return '<div class="bill-mini"><span>🧾 ' + esc(b.name) + '</span><span><b>' + rp(b.amount) + '</b><br><span class="muted">jatuh tempo ' + esc(b.due) + '</span></span></div>'; }).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Tujuan Tabungan</h2><a href="#/tujuan">Semua &rarr;</a></div>' + goalRows + '</div>' +
      '</div></section>';
  }
  function card(icon, label, value, note) {
    return '<div class="stat"><div class="stat-ic">' + icon + '</div><div class="muted">' + label + '</div><div class="stat-val">' + value + '</div><div class="stat-note">' + note + '</div></div>';
  }
  function txRow(t) {
    var sign = t.type === 'in' ? '+' : '−';
    return '<div class="tx"><div class="tx-ic ' + t.type + '">' + (t.type === 'in' ? '↓' : '↑') + '</div>' +
      '<div class="tx-main"><b>' + esc(t.desc) + '</b><span class="muted">' + fmtDate(t.date) + ' &middot; ' + esc(CAT_NAMES[t.cat] || t.cat) + '</span></div>' +
      '<div class="tx-amt ' + t.type + '">' + sign + ' ' + rp(t.amount) + '</div></div>';
  }

  // ---------- Transaksi ----------
  var txFilter = { cat: 'semua', type: 'semua', q: '' };
  function renderTransaksi() {
    var t = totals();
    var list = state.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; })
      .filter(function (x) {
        return (txFilter.cat === 'semua' || x.cat === txFilter.cat) &&
          (txFilter.type === 'semua' || x.type === txFilter.type) &&
          (!txFilter.q || x.desc.toLowerCase().indexOf(txFilter.q.toLowerCase()) !== -1);
      });
    var catOpts = '<option value="semua">Semua kategori</option>' + OUT_CATS.concat(IN_CATS.filter(function (c) { return OUT_CATS.indexOf(c) === -1; })).map(function (c) { return '<option value="' + c + '"' + (txFilter.cat === c ? ' selected' : '') + '>' + esc(CAT_NAMES[c]) + '</option>'; }).join('');
    root.innerHTML =
      '<section class="page-head"><div><h1>Buku Transaksi</h1><p class="lede">' + list.length + ' dari ' + state.transactions.length + ' transaksi &middot; pemasukan ' + rp(t.income) + ' &middot; pengeluaran ' + rp(t.expense) + '</p></div>' +
      '<button class="btn" id="btn-add-tx">+ Tambah Transaksi</button></section>' +
      '<section class="panel filters"><select id="f-cat" aria-label="Filter kategori">' + catOpts + '</select>' +
      '<select id="f-type" aria-label="Filter jenis"><option value="semua"' + (txFilter.type === 'semua' ? ' selected' : '') + '>Pemasukan &amp; pengeluaran</option><option value="in"' + (txFilter.type === 'in' ? ' selected' : '') + '>Pemasukan saja</option><option value="out"' + (txFilter.type === 'out' ? ' selected' : '') + '>Pengeluaran saja</option></select>' +
      '<input id="f-q" type="search" placeholder="Cari: mis. Pasar Minggu, PLN, SPP…" value="' + esc(txFilter.q) + '" aria-label="Cari transaksi">' +
      '<button class="btn btn-ghost" id="btn-reset">Reset Data Contoh</button></section>' +
      '<section class="panel"><div class="tx-list">' + (list.length ? list.map(function (x) {
        return '<div class="tx">' + '<div class="tx-ic ' + x.type + '">' + (x.type === 'in' ? '↓' : '↑') + '</div>' +
          '<div class="tx-main"><b>' + esc(x.desc) + '</b><span class="muted">' + fmtDate(x.date) + ' &middot; ' + esc(CAT_NAMES[x.cat] || x.cat) + '</span></div>' +
          '<div class="tx-amt ' + x.type + '">' + (x.type === 'in' ? '+' : '−') + ' ' + rp(x.amount) + '</div>' +
          '<div class="tx-actions"><button class="mini" data-edit="' + x.id + '">Ubah</button><button class="mini danger" data-del="' + x.id + '">Hapus</button></div></div>';
      }).join('') : '<p class="empty">Tidak ada transaksi yang cocok. Coba ubah filter atau kata kunci.</p>') + '</div></section>';
    document.getElementById('f-cat').onchange = function (e) { txFilter.cat = e.target.value; renderTransaksi(); };
    document.getElementById('f-type').onchange = function (e) { txFilter.type = e.target.value; renderTransaksi(); };
    document.getElementById('f-q').oninput = function (e) { txFilter.q = e.target.value; renderTransaksi(); keepFocus(); };
    document.getElementById('btn-add-tx').onclick = function () { openTxModal(null); };
    document.getElementById('btn-reset').onclick = function () {
      if (confirm('Kembalikan semua data ke contoh awal Keluarga Prasetyo?')) { state = JSON.parse(JSON.stringify(seed)); save(); renderTransaksi(); }
    };
    root.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('Hapus transaksi ini?')) { state.transactions = state.transactions.filter(function (x) { return x.id !== b.getAttribute('data-del'); }); save(); renderTransaksi(); } }; });
    root.querySelectorAll('[data-edit]').forEach(function (b) { b.onclick = function () { openTxModal(b.getAttribute('data-edit')); }; });
  }
  function keepFocus() { var q = document.getElementById('f-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }

  function openTxModal(id) {
    var tx = id ? state.transactions.find(function (x) { return x.id === id; }) : null;
    var isIn = tx ? tx.type === 'in' : false;
    var cats = (isIn ? IN_CATS : OUT_CATS);
    showModal((tx ? 'Ubah Transaksi' : 'Tambah Transaksi'),
      '<label>Jenis<select id="m-type"><option value="out"' + (!isIn ? ' selected' : '') + '>Pengeluaran</option><option value="in"' + (isIn ? ' selected' : '') + '>Pemasukan</option></select></label>' +
      '<label>Deskripsi<input id="m-desc" type="text" required value="' + esc(tx ? tx.desc : '') + '" placeholder="cth: Pasar Minggu — sayur & buah"></label>' +
      '<label>Kategori<select id="m-cat"></select></label>' +
      '<label>Tanggal<input id="m-date" type="date" value="' + (tx ? tx.date : '2026-11-27') + '"></label>' +
      '<label>Jumlah (Rp)<input id="m-amount" type="number" min="1000" step="500" value="' + (tx ? tx.amount : '') + '" placeholder="cth: 87500"></label>',
      function () {
        var type = document.getElementById('m-type').value;
        var desc = document.getElementById('m-desc').value.trim();
        var cat = document.getElementById('m-cat').value;
        var date = document.getElementById('m-date').value || '2026-11-27';
        var amount = parseInt(document.getElementById('m-amount').value, 10);
        if (!desc || !amount || amount <= 0) { alert('Isi deskripsi dan jumlah yang benar.'); return false; }
        if (tx) { tx.type = type; tx.desc = desc; tx.cat = cat; tx.date = date; tx.amount = amount; }
        else state.transactions.push({ id: 't' + Date.now(), date: date, desc: desc, cat: cat, amount: amount, type: type });
        save(); renderTransaksi(); return true;
      });
    var catSel = document.getElementById('m-cat');
    var typeSel = document.getElementById('m-type');
    function fillCats() {
      var list = typeSel.value === 'in' ? IN_CATS : OUT_CATS;
      catSel.innerHTML = list.map(function (c) { return '<option value="' + c + '"' + (tx && tx.cat === c ? ' selected' : '') + '>' + esc(CAT_NAMES[c]) + '</option>'; }).join('');
    }
    fillCats(); typeSel.onchange = fillCats;
  }

  // ---------- Anggaran ----------
  function renderAnggaran() {
    var spent = spentByCat();
    var totalBudget = state.budgets.reduce(function (s, b) { return s + b.budget; }, 0);
    var totalSpent = state.budgets.reduce(function (s, b) { return s + spent[b.id]; }, 0);
    root.innerHTML =
      '<section class="page-head"><div><h1>Anggaran Bulanan</h1><p class="lede">November 2026 &middot; terpakai <b>' + rp(totalSpent) + '</b> dari <b>' + rp(totalBudget) + '</b> (' + pct(totalSpent, totalBudget) + '%) &middot; sisa anggaran <b class="txt-ok">' + rp(totalBudget - totalSpent) + '</b></p></div></section>' +
      '<section class="budget-grid">' + state.budgets.map(function (b) {
        var s = spent[b.id], p = pct(s, b.budget), left = b.budget - s;
        return '<article class="panel budget-card"><div class="budget-top"><span class="budget-ic" style="background:' + b.color + '22;color:' + b.color + '">' + b.icon + '</span>' +
          '<div><h3>' + esc(b.name) + '</h3><span class="muted">' + p + '% terpakai</span></div>' +
          '<button class="mini" data-budget="' + b.id + '">Ubah Batas</button></div>' +
          '<div class="budget-nums"><b>' + rp(s) + '</b><span class="muted">dari ' + rp(b.budget) + '</span></div>' +
          '<div class="bar big"><i class="' + barClass(p) + '" style="width:' + Math.min(p, 100) + '%;background:' + b.color + '"></i></div>' +
          '<div class="budget-foot">' + (left >= 0 ? 'Sisa <b class="txt-ok">' + rp(left) + '</b>' : 'Lebih <b class="txt-over">' + rp(-left) + '</b> dari batas') + ' &middot; ' + state.transactions.filter(function (x) { return x.cat === b.id && x.type === 'out'; }).length + ' transaksi</div></article>';
      }).join('') + '</section>' +
      '<section class="panel tip"><b>💡 Tips Budi &amp; Sari:</b> Belanja pasar turun Rp292.500 dibanding Oktober karena belanja mingguan di Pasar Minggu, bukan tiap hari di minimarket. Listrik hampir penuh — matikan AC siang hari saat rumah kosong.</section>';
    root.querySelectorAll('[data-budget]').forEach(function (btn) {
      btn.onclick = function () {
        var b = state.budgets.find(function (x) { return x.id === btn.getAttribute('data-budget'); });
        showModal('Ubah Batas — ' + b.name,
          '<label>Batas bulanan (Rp)<input id="m-budget" type="number" min="0" step="50000" value="' + b.budget + '"></label><p class="muted">Batas baru berlaku untuk November 2026.</p>',
          function () { var v = parseInt(document.getElementById('m-budget').value, 10); if (isNaN(v) || v < 0) { alert('Masukkan angka yang benar.'); return false; } b.budget = v; save(); renderAnggaran(); return true; });
      };
    });
  }

  // ---------- Tujuan ----------
  function renderTujuan() {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    root.innerHTML =
      '<section class="page-head"><div><h1>Tujuan Tabungan</h1><p class="lede">Total terkumpul <b>' + rp(totalSaved) + '</b> dari target <b>' + rp(totalTarget) + '</b> (' + pct(totalSaved, totalTarget) + '%) &middot; rekening BCA 8210-77-XXXX</p></div>' +
      '<button class="btn" id="btn-add-goal">+ Tujuan Baru</button></section>' +
      '<section class="goal-grid">' + state.goals.map(function (g) {
        var p = pct(g.saved, g.target);
        return '<article class="panel goal-card"><div class="goal-top"><span class="goal-ic" style="background:' + g.color + '22;color:' + g.color + '">🎯</span>' +
          '<div><h3>' + esc(g.name) + '</h3><span class="muted">' + esc(g.detail) + '</span></div><span class="goal-pct">' + p + '%</span></div>' +
          '<div class="bar big"><i style="width:' + Math.min(p, 100) + '%;background:' + g.color + '"></i></div>' +
          '<div class="goal-nums"><b>' + rp(g.saved) + '</b><span class="muted">dari ' + rp(g.target) + ' &middot; kurang ' + rp(g.target - g.saved) + '</span></div>' +
          '<p class="muted">' + esc(g.note) + '</p>' +
          '<button class="btn btn-ghost" data-fund="' + g.id + '">+ Tambah Dana</button></article>';
      }).join('') + '</section>';
    document.getElementById('btn-add-goal').onclick = function () {
      showModal('Tujuan Tabungan Baru',
        '<label>Nama tujuan<input id="m-gname" type="text" placeholder="cth: Umroh Orang Tua"></label>' +
        '<label>Keterangan<input id="m-gdetail" type="text" placeholder="cth: Berangkat 2028"></label>' +
        '<label>Target (Rp)<input id="m-gtarget" type="number" min="100000" step="100000" placeholder="cth: 25000000"></label>',
        function () {
          var name = document.getElementById('m-gname').value.trim();
          var target = parseInt(document.getElementById('m-gtarget').value, 10);
          if (!name || !target || target <= 0) { alert('Isi nama dan target yang benar.'); return false; }
          state.goals.push({ id: 'g' + Date.now(), name: name, detail: document.getElementById('m-gdetail').value.trim() || 'Tabungan keluarga', target: target, saved: 0, color: '#2e7d5b', note: 'Baru dibuat 27 Nov 2026' });
          save(); renderTujuan(); return true;
        });
    };
    root.querySelectorAll('[data-fund]').forEach(function (btn) {
      btn.onclick = function () {
        var g = state.goals.find(function (x) { return x.id === btn.getAttribute('data-fund'); });
        showModal('Tambah Dana — ' + g.name,
          '<label>Jumlah (Rp)<input id="m-fund" type="number" min="10000" step="10000" placeholder="cth: 500000"></label><p class="muted">Dana dipindah dari sisa uang bulan ini. Tercatat sebagai pemasukan tabungan.</p>',
          function () {
            var v = parseInt(document.getElementById('m-fund').value, 10);
            if (!v || v <= 0) { alert('Masukkan jumlah yang benar.'); return false; }
            g.saved += v; g.note = 'Terakhir isi ' + rp(v) + ' pada 27 Nov 2026';
            save(); renderTujuan(); return true;
          });
      };
    });
  }

  // ---------- Tagihan ----------
  function renderTagihan() {
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var paid = state.bills.filter(function (b) { return b.paid; });
    var unpaidSum = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
    function billRow(b) {
      return '<div class="bill"><div class="bill-ic">🧾</div><div class="bill-main"><b>' + esc(b.name) + '</b><span class="muted">' + esc(b.note) + '</span></div>' +
        '<div class="bill-due"><b>' + rp(b.amount) + '</b><span class="muted">jatuh tempo ' + esc(b.due) + (b.paid ? ' &middot; lunas ' + esc(b.paidOn) : '') + '</span></div>' +
        (b.paid ? '<span class="badge ok">✓ Lunas</span>' : '<button class="btn btn-small" data-pay="' + b.id + '">Tandai Lunas</button>') + '</div>';
    }
    root.innerHTML =
      '<section class="page-head"><div><h1>Tagihan &amp; Pengingat</h1><p class="lede">' + unpaid.length + ' tagihan belum lunas &middot; total <b>' + rp(unpaidSum) + '</b> &middot; paling dekat: <b>cicilan motor 28 Nov</b></p></div>' +
      '<button class="btn" id="btn-add-bill">+ Tambah Tagihan</button></section>' +
      '<section class="panel"><h2 class="sec-title">Belum Lunas (' + unpaid.length + ')</h2>' + (unpaid.length ? unpaid.map(billRow).join('') : '<p class="empty">🎉 Semua tagihan sudah lunas!</p>') + '</section>' +
      '<section class="panel"><h2 class="sec-title">Sudah Lunas (' + paid.length + ')</h2>' + paid.map(billRow).join('') + '</section>';
    document.getElementById('btn-add-bill').onclick = function () {
      showModal('Tambah Tagihan',
        '<label>Nama tagihan<input id="m-bname" type="text" placeholder="cth: Iuran Sampah RT"></label>' +
        '<label>Jatuh tempo<input id="m-bdue" type="text" placeholder="cth: 30 Nov 2026"></label>' +
        '<label>Jumlah (Rp)<input id="m-bamount" type="number" min="1000" step="1000" placeholder="cth: 35000"></label>',
        function () {
          var name = document.getElementById('m-bname').value.trim();
          var amount = parseInt(document.getElementById('m-bamount').value, 10);
          if (!name || !amount || amount <= 0) { alert('Isi nama dan jumlah yang benar.'); return false; }
          state.bills.push({ id: 'b' + Date.now(), name: name, due: document.getElementById('m-bdue').value.trim() || '30 Nov 2026', amount: amount, paid: false, paidOn: '', note: 'Ditambahkan 27 Nov 2026' });
          save(); renderTagihan(); return true;
        });
    };
    root.querySelectorAll('[data-pay]').forEach(function (btn) {
      btn.onclick = function () {
        var b = state.bills.find(function (x) { return x.id === btn.getAttribute('data-pay'); });
        b.paid = true; b.paidOn = '27 Nov 2026'; save(); renderTagihan();
      };
    });
  }

  // ---------- Laporan ----------
  function renderLaporan() {
    var t = totals(), spent = spentByCat();
    var lm = state.lastMonth;
    var rows = state.budgets.map(function (b) { return { name: b.name, color: b.color, amount: spent[b.id] }; }).sort(function (a, b) { return b.amount - a.amount; });
    var top = rows[0];
    root.innerHTML =
      '<section class="page-head"><div><h1>Laporan November 2026</h1><p class="lede">Pemasukan ' + rp(t.income) + ' &middot; pengeluaran ' + rp(t.expense) + ' &middot; sisa setelah tabungan ' + rp(t.left) + '</p></div></section>' +
      '<section class="grid2"><div class="panel"><div class="panel-head"><h2>Pengeluaran per Kategori</h2></div><canvas id="ch-bar" width="640" height="360" aria-label="Grafik batang pengeluaran per kategori"></canvas></div>' +
      '<div class="panel"><div class="panel-head"><h2>Uang Masuk vs Keluar</h2></div><canvas id="ch-donut" width="640" height="360" aria-label="Grafik lingkaran pemasukan, pengeluaran dan tabungan"></canvas>' +
      '<div class="legend"><span><i style="background:#2e7d5b"></i>Pengeluaran ' + rp(t.expense) + ' (' + pct(t.expense, t.income) + '%)</span><span><i style="background:#d96c3f"></i>Tabungan ' + rp(t.saved) + ' (' + pct(t.saved, t.income) + '%)</span><span><i style="background:#d9a441"></i>Sisa ' + rp(t.left) + ' (' + pct(t.left, t.income) + '%)</span></div></div></section>' +
      '<section class="grid2"><div class="panel"><div class="panel-head"><h2>5 Pengeluaran Terbesar</h2></div>' +
      rows.slice(0, 5).map(function (r, i) { return '<div class="rank-row"><span class="rank-num">' + (i + 1) + '</span><span>' + esc(r.name) + '</span><b>' + rp(r.amount) + '</b><span class="muted">' + pct(r.amount, t.expense) + '%</span></div>'; }).join('') + '</div>' +
      '<div class="panel"><div class="panel-head"><h2>Bulan Ini vs Oktober</h2></div>' +
      '<table class="cmp"><tr><th></th><th>Oktober</th><th>November</th><th>Selisih</th></tr>' +
      '<tr><td>Pemasukan</td><td>' + rp(lm.income) + '</td><td>' + rp(t.income) + '</td><td class="txt-ok">+ ' + rp(t.income - lm.income) + '</td></tr>' +
      '<tr><td>Pengeluaran</td><td>' + rp(lm.expense) + '</td><td>' + rp(t.expense) + '</td><td class="txt-ok">− ' + rp(lm.expense - t.expense) + '</td></tr>' +
      '<tr><td>Terbesar</td><td>' + esc(lm.topCat) + ' ' + rp(lm.topCatAmount) + '</td><td>' + esc(top.name) + ' ' + rp(top.amount) + '</td><td class="txt-ok">hemat ' + rp(lm.topCatAmount - top.amount) + '</td></tr></table>' +
      '<p class="insight">📈 <b>Kesimpulan:</b> November lebih hemat Rp843.700 dibanding Oktober. Pemasukan naik Rp550.000 dari jualan online Sari. Kategori paling boros tetap Belanja Pasar &amp; Dapur — wajar, karena ada stok beras dan minyak untuk Desember.</p></div></section>';
    drawBar(document.getElementById('ch-bar'), rows);
    drawDonut(document.getElementById('ch-donut'), t);
  }
  function drawBar(cv, rows) {
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    var max = Math.max.apply(null, rows.map(function (r) { return r.amount; }));
    var padL = 150, padB = 34, padT = 14, barH = 26, gap = 12;
    ctx.font = '13px system-ui, sans-serif';
    rows.forEach(function (r, i) {
      var y = padT + i * (barH + gap);
      var w = (W - padL - 90) * r.amount / max;
      ctx.fillStyle = '#5b5347'; ctx.textAlign = 'right';
      ctx.fillText(r.name.replace(' & ', ' & '), padL - 10, y + 17);
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.roundRect(padL, y, Math.max(w, 4), barH, 5); ctx.fill();
      ctx.fillStyle = '#2b2620'; ctx.textAlign = 'left';
      ctx.fillText('Rp' + (r.amount / 1000000).toFixed(2).replace('.', ',') + ' jt', padL + w + 8, y + 17);
    });
    ctx.fillStyle = '#8a8172'; ctx.textAlign = 'left'; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Angka dalam jutaan Rupiah — total pengeluaran Rp6.276.300', padL, H - 8);
  }
  function drawDonut(cv, t) {
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    var cx = W / 2, cy = H / 2 - 6, R = 120, r = 74;
    var parts = [
      { label: 'Pengeluaran', value: t.expense, color: '#2e7d5b' },
      { label: 'Tabungan', value: t.saved, color: '#d96c3f' },
      { label: 'Sisa', value: t.left, color: '#d9a441' },
    ];
    var total = t.income, a0 = -Math.PI / 2;
    parts.forEach(function (p) {
      var a1 = a0 + Math.PI * 2 * p.value / total;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
      var mid = (a0 + a1) / 2;
      var lx = cx + Math.cos(mid) * (R + 30), ly = cy + Math.sin(mid) * (R + 30) + 4;
      ctx.fillStyle = '#2b2620'; ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = Math.cos(mid) > 0.4 ? 'left' : Math.cos(mid) < -0.4 ? 'right' : 'center';
      ctx.fillText(p.label + ' ' + Math.round(p.value / total * 100) + '%', lx, ly);
      a0 = a1;
    });
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#fffdf8'; ctx.fill();
    ctx.fillStyle = '#2b2620'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Rp12,45 jt', cx, cy - 2);
    ctx.fillStyle = '#8a8172'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Pemasukan Nov', cx, cy + 20);
  }

  // ---------- Modal ----------
  var modal = document.getElementById('modal');
  function showModal(title, bodyHtml, onSave) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    modal.classList.add('open');
    document.getElementById('modal-save').onclick = function () { if (onSave() !== false) closeModal(); };
    document.getElementById('modal-cancel').onclick = closeModal;
    modal.onclick = function (e) { if (e.target === modal) closeModal(); };
    var first = modal.querySelector('input, select'); if (first) first.focus();
  }
  function closeModal() { modal.classList.remove('open'); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  window.addEventListener('hashchange', route);
  route();
})();
