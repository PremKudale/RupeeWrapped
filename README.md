<div align="center">

# Money Wrapped 2026

**An interactive personal finance workspace & year-in-review built for Indian college students.**

[![React](https://img.shields.io/badge/React-19-0A1B5E?style=for-the-badge&logo=react&logoColor=F2C14E)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-0A1B5E?style=for-the-badge&logo=vite&logoColor=7FA0FF)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0A1B5E?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0A1B5E?style=for-the-badge&logo=framer&logoColor=F2C14E)](https://www.framer.com/motion/)
[![Mode](https://img.shields.io/badge/Status-Client--Side_Prototype-F2C14E?style=for-the-badge&labelColor=050E36)](#planned-backend-architecture-v20-roadmap)

[Features](#-core-features) • [Architecture](#%EF%B8%8F-architecture) • [Insights Engine](#-insights--analytics-engine) • [Planned Backend](#-planned-backend-architecture-v20-roadmap) • [Quick Start](#-quick-start)

</div>

---

> [!NOTE]
> **Simulation & Privacy Notice:** The current release is a **100% client-side prototype** with **no backend, authentication, or external API calls**. Default transaction histories are generated deterministically in the browser via a seeded PRNG (`src/data/transactions.js`), and any uploaded CSV or manual expense stays strictly inside browser memory.

---

## ✨ Core Features

| Module | What It Does | Interactive Controls |
| :--- | :--- | :--- |
| **📊 Overview Dashboard** | KPI cards (`Total Spend`, `Net Savings`, `UPI Adoption`, `Biggest Single Tap`), Category Donut, 12-month Savings Curve, Top Merchants & Chai Meter | Click donut slices/bars to drill into Ledger; click month nodes to inspect monthly cashflow; inline name editor |
| **🕒 Spending Analytics** | `7×24` Spending Clock heatmap, Monthly Spend Pace (`Jan–Dec`), Payment Methods (`UPI` / `Card` / `Cash`), Money Personality diagnostic | Click any dot in the `7×24` matrix to inspect that exact day & hour's orders and ₹ total |
| **📒 2026 Transactions** | Full expense log formatted in `en-IN` (`₹`) with real-time search, multi-filter toolbar & summary metrics | Filter by Month, Category, or Method; sort by Date or Amount; `+ Add Expense`; export filtered CSV |
| **🧪 2027 Money Lab** | Forward-looking **What-If Habit Simulator** + **5-Year SIP Estimator (12% p.a.)** + **Monthly Allowance Guardrails** + Goal Runway | Drag sliders to trim late-night delivery, chai runs, impulse shopping & subscriptions; pick or customize savings goals |
| **🎴 Wrapped Studio** | Collector-edition vertical 2026 summary card ready to share | Switch themes (`Royal Gold`, `Midnight Blue`, `Emerald Luxe`), edit name, trigger confetti, export 2× PNG (`html-to-image`) |
| **👥 Personas & CSV** | Instant dataset switcher + local CSV parser | Switch between **Prem**, **Ananya**, and **Kabir**, or upload/paste your own CSV |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Current["v1.0 — Current Client-Side App (Browser)"]
        UI["React 19 + Tailwind v4 Views"]
        DATA["Seeded Generator / CSV Parser<br/>(transactions.js)"]
        ENGINE["Pure Insights & 2027 Lab Engine<br/>(insights.js)"]
        EXPORT["PNG Card & CSV Export<br/>(html-to-image)"]
        DATA --> ENGINE --> UI --> EXPORT
    end

    subgraph Planned["v2.0 — Planned Backend (Roadmap)"]
        API["REST API Gateway<br/>(Node.js / Express or FastAPI)"]
        AUTH["JWT / OAuth Auth"]
        DB[("PostgreSQL + Prisma")]
        INGEST["UPI / Bank Statement Parser<br/>& Account Aggregator Sync"]
        UI -. "Planned HTTPS JSON" .-> API
        API --> AUTH
        API --> DB
        API --> INGEST
    end
```

<details>
<summary><strong>📁 Explore Project File Structure</strong></summary>

```text
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── data/
    │   └── transactions.js          # Seeded Mulberry32 PRNG + 3 student presets + sample CSV
    ├── utils/
    │   └── insights.js              # Pure analytics, CSV parser & 2027 What-If / SIP engine
    └── components/
        ├── AnimatedNumber.jsx       # Motion-safe numeric count-up
        ├── DataImportModal.jsx      # Persona switcher & local CSV uploader/paster
        ├── PersonalityBadge.jsx     # Custom SVG illustrations for all 5 archetypes
        ├── layout/
        │   └── AppShell.jsx         # Desktop sidebar + mobile bottom tabs + top action bar
        ├── modals/
        │   └── AddExpenseModal.jsx  # Quick-log expense modal
        └── views/
            ├── OverviewView.jsx     # KPI bento, Donut, Savings Waveform, Chai Meter
            ├── AnalyticsView.jsx    # 7x24 Heatmap, Personality card, Monthly & Method charts
            ├── TransactionsView.jsx # Search, Month/Category/Method filters, CSV export
            ├── PlannerView.jsx      # 2027 What-If Simulator, SIP growth & Category Guardrails
            └── WrappedCardView.jsx  # Themeable PNG Share Card + canvas-confetti
```

</details>

---

## 🧠 Insights & Analytics Engine

All computations in [`src/utils/insights.js`](src/utils/insights.js) are written as pure functions so the same engine works identically on synthetic presets, manually logged expenses, or imported CSV files.

<details>
<summary><strong>🎭 How the 5 Money Personalities Are Computed</strong></summary>

| Archetype | Primary Signal Scored |
| :--- | :--- |
| **The Midnight Foodie** | High count of post-10 PM `Food` deliveries (`Swiggy` / `Zomato`) + late-night heatmap peak |
| **The Chai Loyalist** | High frequency of `Chai and Snacks` visits across tapris and campus canteens |
| **The Weekend Spender** | High share of total ₹ spent between Friday evening and Sunday night |
| **The Subscription Collector** | High density of recurring monthly `Subscriptions` |
| **The Quiet Saver** | Consistent positive monthly surplus and >25% overall savings rate |

</details>

<details>
<summary><strong>📄 Supported CSV Import Schema (Client-Side)</strong></summary>

Upload or paste any CSV with a header row containing `date`, `merchant`, `category`, `amount`, and `method`:

```csv
date,merchant,category,amount,method
2026-01-04T17:20:00,Chai stall,Chai and Snacks,25,UPI
2026-01-08T22:15:00,Swiggy,Food,340,UPI
2026-02-14T20:45:00,BookMyShow,Entertainment,520,UPI
2026-10-15T21:30:00,Amazon,Shopping,4599,Card
```

> A downloadable sample file is also built directly into the **Switch / CSV** modal inside the app.

</details>

---

## 🔮 Planned Backend Architecture (v2.0 Roadmap)

> The items below outline the planned server-side upgrade to turn this prototype into a persistent multi-device student finance platform. **None of the backend endpoints below are implemented yet.**

### Feature Checklist
- [x] Deterministic seeded 2026 student datasets (3 distinct personas)
- [x] Pure client-side analytics engine (`en-IN` ₹ formatting, `7×24` heatmap, savings streak, personality scoring)
- [x] Interactive Ledger with search, multi-filter, quick-add & CSV import/export
- [x] 2027 Money Lab (`What-If` habit simulator, 5-year 12% SIP projection, allowance guardrails & goal runway)
- [x] Themeable PNG Wrapped Card export (`html-to-image` + `canvas-confetti`)
- [ ] User authentication (JWT + Google OAuth) & cloud persistence
- [ ] PostgreSQL database for multi-year transaction history & custom budgets
- [ ] Automated PDF/CSV bank statement & UPI alert parser microservice
- [ ] Shareable public Wrapped card permalinks (`/u/:username/2026`)

<details>
<summary><strong>🗄️ Planned PostgreSQL Schema & REST API Contract</strong></summary>

#### Planned Database Tables
- `users`: `id`, `name`, `email`, `college_name`, `monthly_allowance_inr`, `created_at`
- `transactions`: `id`, `user_id`, `occurred_at`, `merchant`, `category`, `amount_inr`, `payment_method`, `source` (`manual` | `csv` | `aa_sync`)
- `budgets_2027`: `id`, `user_id`, `category`, `monthly_cap_inr`, `target_savings_pct`
- `goals`: `id`, `user_id`, `title`, `target_amount_inr`, `saved_amount_inr`, `target_date`
- `wrapped_snapshots`: `id`, `user_id`, `year`, `archetype_id`, `metrics_json`, `share_slug`

#### Planned API Endpoints
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticate user and issue JWT session |
| `GET` | `/api/v1/transactions` | Fetch paginated, filtered transactions by month/category/method |
| `POST` | `/api/v1/transactions` | Create a single expense or bulk-import parsed CSV/statement rows |
| `GET` | `/api/v1/insights/:year` | Return computed KPIs, heatmap matrix, savings streak & personality |
| `PUT` | `/api/v1/planner/2027` | Persist 2027 allowance, habit simulator levers & category guardrails |
| `POST` | `/api/v1/wrapped/share` | Generate a public read-only snapshot link for a student's Wrapped card |

</details>

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `v18+` (verified on `v22.21.0`)
- **npm** `v9+`

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev

# 3. Build for production
npm run build
```

Then open `http://localhost:5173/` in your browser.
