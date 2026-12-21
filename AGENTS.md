# AGENTS.md — Engineering Rules for `fahdka.my.id`

## 1. Source of Truth
Selalu baca dokumen berikut sebelum menulis atau memodifikasi fitur:
- `docs/PRD.md` — Cakupan MVP vs Fase 2, arsitektur route, & keamanan.
- `docs/DESIGN_SYSTEM.md` — Token warna 60-30-10, tipografi, & standar animasi.
- `docs/SANITY_SCHEMA.md` — Skema CMS & strategi revalidasi.
- `docs/CONTENT_DATA.md` — Data asli pemilik (DILARANG mengarang metrik/pengalaman baru).
- `docs/mockups/dark-mode.jpg` & `docs/mockups/light-mode.jpg` — Acuan visual utama.

## 2. Strict Architectural Guardrails
1. **Route Isolation:** `src/app/studio/[[...tool]]/page.tsx` dan `src/app/api/**` WAJIB berada di luar `src/app/[locale]/` dan dikecualikan dari `next-intl` middleware.
2. **TypeScript Strict:** `strict: true` wajib aktif. Dilarang menggunakan `any` atau menonaktifkan rule ESLint tanpa alasan eksplisit.
3. **Modern Motion Packages:** Gunakan `motion/react` (bukan import lawas), `lenis/react`, dan jika memakai GSAP wajib gunakan `@gsap/react` (`useGSAP`) untuk mencegah *memory leak*.
4. **Performance & A11y First:**
   - Custom cursor wajib nonaktif pada `(pointer: coarse)` dan `prefers-reduced-motion: reduce`.
   - Widget interaktif/fisika berat wajib menggunakan `next/dynamic(..., { ssr: false })`.
   - Gunakan `next/image` (dengan optimasi Sanity Image Loader) untuk semua gambar.
5. **Security Non-Negotiables:**
   - Dilarang menaruh token write, email penerima form, atau secret di `NEXT_PUBLIC_*`.
   - Seluruh Server Actions (seperti Contact Form) wajib divalidasi dengan `zod` + honeypot + verifikasi Cloudflare Turnstile di sisi server.
   - Endpoint `/api/revalidate` wajib memverifikasi HMAC signature Sanity.
   - Nomor WhatsApp tidak boleh di-render mentah di HTML/JSX publik; arahkan lewat `/api/contact/whatsapp`.

## 3. Workflow & Quality Gates
Kerjakan satu milestone kecil dalam satu waktu. Setelah setiap milestone selesai, WAJIB jalankan dan pastikan lulus 100%:
1. `npm run lint`
2. `npm run typecheck` (`tsc --noEmit`)
3. `npm run build`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
