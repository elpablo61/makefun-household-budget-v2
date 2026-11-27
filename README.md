[![Best Household Budget Site](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/elpablo61/makefun-household-budget-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Entries](https://make.fun/badge/best-household-budget-site-20261126-1457/elpablo61/makefun-household-budget-v2/entries.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/elpablo61/makefun-household-budget-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Dompet Prasetyo — Anggaran Keluarga Prasetyo

A household budget site for an Indonesian family, built for the
[best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
competition on make.fun. Plain static files, no build step, no network
request: open `app/index.html` in a browser (or run `node serve.ts` and
open http://localhost:8080).

## What it does

**Dompet Prasetyo** follows Keluarga Prasetyo — Budi & Sari, Nadia (12) and
Rizky (8) in Bintaro — through November 2026, with real, consistent Rupiah
figures everywhere (income Rp12.450.000, spending Rp6.276.300, savings target
Rp2.000.000, Rp4.173.700 left).

- **Dashboard** — income, spending, savings and unpaid bills at a glance,
  budget progress bars, latest transactions, nearest due bills, savings goals.
- **Transaksi** — the full book of 38 transactions (Pasar Minggu, Super Indo,
  PLN tokens, SPP, Pertalite…). Add, edit and delete entries, filter by
  category or type, live search. Saved in localStorage.
- **Anggaran** — 8 monthly budgets (Belanja Pasar & Dapur, Listrik & Air,
  Sekolah Anak, Transport & Bensin, Makan di Luar, Arisan & Sosial, Hiburan &
  Langganan, Kesehatan) with progress bars, warnings near the limit, and
  editable limits.
- **Tujuan** — 4 savings goals (Dana Darurat, Liburan Yogyakarta, Laptop untuk
  Nadia, Renovasi Dapur) with progress and an add-funds flow, plus new goals.
- **Tagihan** — 7 bills with due dates; mark paid, add new bills.
- **Laporan** — bar chart of spending per category and a donut of
  income vs spending vs savings (hand-drawn canvas, no libraries), top-5
  spending, and a November-vs-October comparison.

Hash routing links every page: `#/`, `#/transaksi`, `#/anggaran`,
`#/tujuan`, `#/tagihan`, `#/laporan`. The layout adapts to phones.

## Files

- `app/index.html`, `app/style.css`, `app/app.js`, `app/data.js` — the site
- `main.ts` — copies `app/` + `screenshots/` to `/output` and writes
  `/output/dossier.json` via `vendor/makefun-frontend.ts`
- `screenshots/` — 4 real renders of the site (dashboard, transactions,
  report, phone dashboard)

## License

MIT — see [LICENSE](LICENSE).
