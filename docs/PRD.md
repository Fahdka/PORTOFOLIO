# Product Requirements Document (PRD)
## Project: Fahd Khalaf Raissa — Personal Portfolio & Studio (`fahdka.my.id`)
- **Owner:** Fahd Khalaf Raissa (Batam, Indonesia · UTC+7)
- **Positioning:** Full-Stack Product Engineer
- **Target Hosting:** Vercel (Hobby Tier) + Custom Domain `fahdka.my.id` (Auto SSL)
- **Languages:** Bilingual — Bahasa Indonesia (`/id`) & English (`/en`)

---

## 1. Tujuan Produk & Target Audiens

Portofolio ini dirancang bukan sekadar brosur statis, melainkan **bukti langsung kemampuan rekayasa produk (*Product Engineering*)** bagi tiga audiens utama:

1. **HRD, Tech Recruiter, & Engineering Manager**
   - *Kebutuhan:* Scanning cepat dalam <60 detik untuk memvalidasi *tech stack* nyata, peran spesifik, kedalaman keputusan arsitektur, metrik pengujian/produksi, dan akses unduh CV.
2. **Klien Freelance / UMKM / Bisnis**
   - *Kebutuhan:* Bukti kemampuan menyelesaikan masalah bisnis nyata (seperti *pricing engine*, *admin OS*, *deployment* mandiri) serta jalur kontak cepat & profesional.
3. **Penyeleksi Akademi / Bootcamp / Beasiswa Teknologi**
   - *Kebutuhan:* Rekam jejak konsistensi belajar, pengalaman organisasi/kepemimpinan kampus, sertifikasi terverifikasi, dan tulisan teknis.

---

## 2. Information Architecture & Sitemap

```text
/                         -> Redirect otomatis ke /en atau /id (via next-intl middleware)
/[locale]                 -> Home (Hero, Selected Works, About & Stack, Experience, Featured Certifications, Contact CTA)
/[locale]/projects        -> Arsip Seluruh Proyek & Filter Kategori
/[locale]/projects/[slug] -> Detail Case Study (Problem -> Architecture -> Decisions -> Metrics -> Gallery)
/[locale]/certifications  -> Arsip Lengkap Sertifikasi & Coursework + Filter + Lightbox Preview
/[locale]/blog            -> Daftar Catatan Teknis + Filter Kategori & Tag (Fase 2)
/[locale]/blog/[slug]     -> Artikel Teknis (Code Highlight, ToC, Reading Time) (Fase 2)
/[locale]/lab             -> Interactive Craft / Mini Physics & Motion Lab (Fase 2)
/studio                   -> Sanity Embedded Studio (Owner-Only, DI LUAR [locale])
/api/revalidate           -> On-Demand Revalidation Webhook (HMAC Secret Verified)
/api/contact/whatsapp     -> Anti-Scraping Redirect Handler ke WhatsApp
/sitemap.xml & /robots.txt-> Dynamic Bilingual SEO Sitemap (exclude /studio & /api)
```

---

## 3. Cakupan Fitur per Fase

### Fase 1 — MVP (Production Launch di `fahdka.my.id`)
1. **Design System & Dual-Theme Engine:**
   - Default **Dark Mode** (`Obsidian + Gemini Blue Aurora + Luminous Gold Glow`) dengan *toggle* mulus ke **Light Mode** (`Porcelain White`) via `@wrksz/themes` (bebas *hydration flash*).
2. **Floating Pill Navbar:**
   - Monogram `FK`, nama & indikator status (`Available for Projects & Internships`), tautan navigasi, **ID/EN Switcher** tanpa *layout shift*, **Theme Toggle**, dan tombol CTA `Let's Build →`.
   - Pada mobile (<768px): tombol menu ringkas dengan *animated drawer*.
3. **Interactive Playful Hero Section:**
   - Tipografi kinetik (`FAHD KHALAF RAISSA`), *luminous gold badge* (`FULL-STACK PRODUCT ENGINEER`), *value proposition* singkat, *floating interactive tech pills*, tombol CTA utama (`Explore Works` / `Let's Build`) & status/tombol CV.
   - Komposisi *featured card preview* bergaya miring halus (`-4°` / `+3°`) yang melurus saat *hover* di desktop, namun tersusun vertikal rapi & ringan di mobile.
4. **Selected Case Studies (Projects):**
   - Halaman daftar & detail studi kasus berstruktur: **Context & Problem → System Architecture → Key Engineering Decisions → Production Metrics & Outcomes → Tech Stack**.
   - Penanganan status *deployment* dinamis (`live`, `maintenance`, `demo_on_request`) untuk mencegah tautan mati.
5. **About & Honest Engineering Stack:**
   - Narasi singkat + pemisahan eksplisit **Core Stack** vs **Familiar / Exploring**.
   - Monogram `FK` sebagai *fallback* visual bersih hingga foto asli diunggah via Sanity.
6. **Timeline Pendidikan, Organisasi, & Pengalaman Kerja:**
   - Tampilan kronologis terkelompok (*Education*, *Campus Leadership*, *Professional Experience*) dengan porsi proporsional (fokus utama tetap *Product Engineering*).
7. **Certifications & Coursework:**
   - Menampilkan 3–4 sertifikat `featured` di Beranda + halaman `/certifications` dengan filter kategori dan **Modal Lightbox** untuk meninjau gambar sertifikat serta tautan verifikasi.
8. **Contact Section & Anti-Spam Form:**
   - Next.js Server Action + **Zod** + **Resend** (`CONTACT_RECEIVER_EMAIL` hanya di server env) + Honeypot + **Cloudflare Turnstile**.
   - Tombol *Copy Email*, tautan sosial (GitHub, LinkedIn, Instagram), dan tombol WhatsApp aman via `/api/contact/whatsapp` (dikontrol *toggle* `showWhatsappButton`).
   - Tombol Download CV PDF (mendukung unggahan ID/EN via Sanity; menampilkan status informatif bila belum diunggah).
9. **Bilingual SEO & Open Graph:**
   - `generateMetadata`, `alternates.languages` (`id`, `en`), JSON-LD `Person` & `WebSite` schema, dan dynamic OG Image.

### Fase 2 — Personal Studio & Craftsmanship Polish
1. **Sanity Embedded Studio (`/studio`) + On-Demand Revalidation:**
   - Manajemen konten penuh (Profil, Proyek, Pengalaman, Sertifikasi, Blog, Pengaturan Kontak & CV PDF) langsung *live* dalam ~1–2 detik via `revalidateTag()`.
2. **Blog / Catatan Teknis Dwibahasa:**
   - Portable Text dengan *syntax highlighting* (Shiki), tombol *Copy Code*, *Table of Contents* interaktif, estimasi waktu baca otomatis, dan filter kategori dinamis dari Sanity.
3. **Interactive Craft / Mini Playground Lab:**
   - Widget fisika/interaksi ringan (kontrol *Speed*, *Bounce*, *Friction* seperti pada mockup) di-*lazy-load* (`next/dynamic`, `ssr: false`) agar tidak mengganggu LCP halaman utama.
4. **Command Palette (`Ctrl/Cmd + K`):**
   - Navigasi cepat ke halaman, studi kasus, artikel blog, ganti tema, ganti bahasa ID/EN, dan salin kontak.

---

## 4. Non-Functional Requirements & Keamanan

- **Performa:** Lighthouse Performance ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100 (desktop & mobile). Animasi wajib berjalan pada properti GPU-composited (`transform`, `opacity`) di 60fps.
- **Aksesibilitas:** Patuh `prefers-reduced-motion: reduce` (matikan *parallax*, *magnetic cursor*, dan animasi kontinu). *Custom cursor* wajib nonaktif pada perangkat `(pointer: coarse)`. Kontras teks minimal WCAG AA (≥ 4.5:1).
- **Keamanan:**
  - Tidak ada *secret/write token* di variabel `NEXT_PUBLIC_*`.
  - `CONTACT_RECEIVER_EMAIL`, `RESEND_API_KEY`, `SANITY_REVALIDATE_SECRET`, dan `TURNSTILE_SECRET_KEY` wajib server-only.
  - Verifikasi HMAC signature pada `/api/revalidate`.
  - CORS Origins di Sanity Dashboard dikunci hanya ke `https://fahdka.my.id`, `https://www.fahdka.my.id`, dan `http://localhost:3000`.
  - Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`) di `next.config.ts`.
