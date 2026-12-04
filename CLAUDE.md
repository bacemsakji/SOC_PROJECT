# Frontend Design Rules — Smart Healthcare HIS

## 1. Aesthetic Direction
High-craft clinical & medical operations workspace (inspired by Linear, Stripe, and modern EHR tools — crisp, high-density, calm, authoritative). Zero generic SaaS tropes: no uniform 3-card grids, no chunky pastel badges, no heavy drop-shadows, no centered floating login card, no "Inter-only" typography.

## 2. Typography (`index.html` & `index.css`)
- Page/section headings: `Plus Jakarta Sans` or `Instrument Sans`, tight tracking `-0.02em`, weight `600`.
- Body, patient tables, vitals, telemetry: `Inter` with `tabular-nums` enabled.
- Headings must not read like body copy — distinct size/weight/tracking scale.

## 3. Color & Surface Tokens (`index.css`)
Replace `#f8fafc`, `#f1f5f9`, and `#0f172a` hexes with semantic CSS custom properties:
- `--bg-canvas` — page background
- `--bg-surface` — card/panel background
- `--bg-subtle` — secondary surface / hover states
- `--border-hairline` — 1px borders for hierarchy
- `--text-primary` — primary text
- `--text-muted` — secondary/tertiary text
- `--accent-primary` — single deep clinical teal `#0d9488` (`teal-600`), used strictly for primary actions and active navigation/row states.

## 4. Sharp Geometry & Elevation
- `0px` border-radius on data tables, metric strips, and structural grid panes.
- `4px` (`rounded`) max on buttons, inputs, and badges.
- `6px` (`rounded-md`) only on modal dialogs.
- No `shadow-sm` or `shadow-lg` on static cards — use `1px` hairline borders for hierarchy.

## 5. Layout Diversity (Ban Cloned Grids)
Never reuse the same `lg:grid-cols-3` template across pages. Tailor each view:
- `LoginPage.tsx`: Asymmetric split-screen (left editorial/clinical brand & system status panel, right left-aligned form — no centered floating card).
- `AdminDashboard` & `DoctorDashboard`: Asymmetric workspace with a prioritized KPI header (differentiated primary metric, not 4 identical boxes) and full-width operational queue.
- `PatientsPage`, `EmergenciesPage`, `AppointmentsPage`: Master-detail split view where selecting a row highlights in `teal-50/60` and updates the right-hand CNAM dossier or triage inspector.

## 6. Status Badges & Tables
- Replace chunky `bg-*-50 border-*-200` pastel pills with compact `text-[11px]` status indicators (subtle dot + crisp label, or low-profile borderless tint).
- Remove heavy `bg-slate-50` table headers in favor of clean `1px` bottom-bordered uppercase micro-headers (`text-[11px] tracking-wider`).
