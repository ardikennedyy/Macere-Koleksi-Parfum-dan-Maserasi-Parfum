# Maceré Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Maceré**, a warm-luxury editorial Indonesian perfume collection and maceration tracker web app powered by Vite, React, TypeScript, Tailwind CSS, Firebase Auth, and Cloud Firestore real-time sync, preloaded with 120+ real perfumes across Middle East, Europe, Indonesia, and global regions.

**Architecture:** Client-side React SPA routed via `react-router-dom` with Firebase Auth guarding private user collections (`users/{uid}/collection` and `logs` subcollection) subscribed in real time via Firestore `onSnapshot`. A bundled 120+ perfume Master Catalog syncs into Firestore `perfume_catalog` and supports instant search, regional filtering, and custom user additions. Pure domain modules compute maceration progress, daily scent recommendations, and layering pairs.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, React Router v7, Firebase v11 (Auth + Firestore), Lucide React, Vitest.

**Spec:** [2026-12-25-macere-design.md](file:///c:/PROJECT%20ARDI%202/docs/superpowers/specs/2026-12-25-macere-design.md)

## Global Constraints

- UI & copy in Indonesian, matching the 4 uploaded Maceré editorial mockups (`#FAF8F5` page bg, `#FFFFFF` cards, `#EAE5DD` borders, `#F5F2EC` soft surfaces, `#1E1B18` primary text, `#6E665E` muted text, `#A84A14` terracotta accent, `Playfair Display` headings + `Plus Jakarta Sans` body).
- Firebase configuration read from `VITE_FIREBASE_*` env vars; app must never crash with a blank screen when `.env.local` is unconfigured.
- Firestore Security Rules (`firestore.rules`) must restrict `users/{uid}/**` strictly to `request.auth.uid == uid`.
- Master Catalog must include ≥120 real perfumes spanning `Timur Tengah`, `Eropa`, `Indonesia`, and `Lainnya`.
- Editorial studio perfume bottle visuals stored in `public/images/bottles/` for consistent luxury presentation.

## Review Focus

1. Unconfigured `.env.local` (missing `VITE_FIREBASE_*`): app renders a clear Indonesian Firebase setup screen instead of crashing.
2. Maceration edge cases (`macerationTargetDays <= 0`, future `macerationStartDate`, or elapsed days exceeding target): progress clamps cleanly to `0–100%` without `NaN` or negative remaining days.
3. Empty user collection on `/rekomendasi` or `/detail`: gracefully falls back to Master Catalog or displays an inviting empty state with a CTA to add perfumes.
4. `Pilih Acak` on `/rekomendasi` when multiple ready-to-wear perfumes exist: avoids returning the exact same perfume twice in a row.
5. Adding a maceration log updates both `logs` subcollection and denormalized `latestLogNote`/`latestLogDate` on the parent perfume so `/tracker` reflects it immediately in real time.

---

### Task 1: Project Scaffolding, Design Tokens & Editorial Bottle Assets
- **Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `.env.example`, `firestore.rules`, `README.md`, `public/images/bottles/*.png`
- **Deliverable:** Working Vite + React + TS + Tailwind v4 + Vitest project with Playfair Display & Plus Jakarta Sans fonts, Maceré color tokens, and 6 generated editorial studio perfume bottle photos.

### Task 2: Domain Types, Maceration Logic & Recommendation Engine (TDD)
- **Files:** `src/types/perfume.ts`, `src/lib/maceration.ts`, `src/lib/recommendations.ts`, `src/lib/__tests__/maceration.test.ts`, `src/lib/__tests__/recommendations.test.ts`
- **Deliverable:** Tested pure domain logic for progress calculation, Indonesian date formatting, nearest-completion sorting, mood-based Scent of the Day selection, and Layering pairing generation.

### Task 3: Master Perfume Catalog (120+ Real Perfumes) & Sample Starter Data
- **Files:** `src/data/perfumeCatalog.ts`, `src/data/sampleCollection.ts`, `src/data/__tests__/perfumeCatalog.test.ts`
- **Deliverable:** 120+ authentic perfumes across Timur Tengah, Eropa, Indonesia, and Lainnya with verified notes, longevity/sillage, occasions, weather tags, and studio bottle image paths.

### Task 4: Firebase Client, Auth Context & Real-Time Firestore Hooks
- **Files:** `src/lib/firebase.ts`, `src/context/AuthContext.tsx`, `src/hooks/useCatalog.ts`, `src/hooks/useCollection.ts`, `src/hooks/useMacerationLogs.ts`
- **Deliverable:** Safe Firebase initialization, Email/Password + Google Auth context, and real-time `onSnapshot` hooks for catalog, user collection, and maceration logs.

### Task 5: App Shell, Navbar, Firebase Setup Screen & Login Page
- **Files:** `src/components/Navbar.tsx`, `src/components/FirebaseSetupScreen.tsx`, `src/pages/LoginPage.tsx`, `src/App.tsx`, `src/main.tsx`
- **Deliverable:** Complete routing, protected routes, Maceré editorial navbar, setup fallback screen, and 2-column luxury login/register page.

### Task 6: Koleksi Page (`/`) & `+ Tambah Parfum` Modal
- **Files:** `src/pages/CollectionPage.tsx`, `src/components/AddPerfumeModal.tsx`
- **Deliverable:** Faithful Mockup 1 UI with real-time search, status/aroma/region filters, 2-column perfume cards, and modal for searching the 120+ Master Catalog or adding custom perfumes.

### Task 7: Tracker Maserasi Page (`/tracker`)
- **Files:** `src/pages/TrackerPage.tsx`, `src/components/AddLogModal.tsx`
- **Deliverable:** Faithful Mockup 2 UI with summary widget, status tabs, nearest-completion sorting, terracotta progress bars, latest note box, and quick log entry modal.

### Task 8: Detail Parfum Page (`/parfum/:id` & `/detail`)
- **Files:** `src/pages/PerfumeDetailPage.tsx`
- **Deliverable:** Faithful Mockup 3 UI with bottle showcase card, aroma pyramid (Top/Middle/Base), performance bars, moments grid, editable personal review, chronological maceration log timeline, and bottle edit/delete controls.

### Task 9: Rekomendasi & Layering Page (`/rekomendasi`)
- **Files:** `src/pages/RecommendationsPage.tsx`
- **Deliverable:** Faithful Mockup 4 UI with interactive mood selector (`Panas`, `Hujan`, `Hangout`, `Formal`), `Pilih Acak` button, and 3-column `Ide Layering` (`BASE` + `TOPPER`) cards.

### Task 10: Verification (Unit Tests + Production Build)
- **Deliverable:** All Vitest unit tests passing (`npm test`) and clean TypeScript + Vite production build (`npm run build`).
