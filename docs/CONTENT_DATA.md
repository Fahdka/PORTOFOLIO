# Verified Seed Content Data (Bilingual ID / EN)
> Prinsip Anti-Halusinasi: Seluruh fakta, tanggal, peran, dan metrik di bawah bersumber 100% dari data terverifikasi pemilik. Bagian bertanda `[PLACEHOLDER]` wajib diisi sendiri melalui Sanity `/studio`.

---

## 1. Identitas & Hero Copy

- **Nama:** Fahd Khalaf Raissa
- **Lokasi:** Batam, Indonesia (UTC+7)
- **Badge Role:**
  - **EN:** `FULL-STACK PRODUCT ENGINEER`
  - **ID:** `FULL-STACK PRODUCT ENGINEER`
- **Navbar Status:**
  - **EN:** `Available for Projects & Internships`
  - **ID:** `Tersedia untuk Proyek & Magang`
- **Hero Subheadline:**
  - **EN:** `Building end-to-end web products—from resilient backend architecture and database design to tactile, high-performance interfaces.`
  - **ID:** `Merancang dan membangun produk web end-to-end—dari arsitektur backend dan pemodelan database yang tangguh hingga antarmuka interaktif berperforma tinggi.`
- **About Bio:**
  - **EN:** `I am Fahd Khalaf Raissa, an Information Technology undergraduate at Universitas Internasional Batam (2025–present) and a Software Engineering graduate from SMK Negeri 7 Batam (89.15 average). I focus on Full-Stack Product Engineering—spanning GraphQL/REST APIs, PostgreSQL modeling, stateless authentication, interactive UI craft, and self-hosted Linux VPS deployment. Balancing full-time operational work alongside evening university studies has trained me to ship with strict attention to detail, clear documentation, and production accountability.`
  - **ID:** `Saya Fahd Khalaf Raissa, mahasiswa S1 Teknologi Informasi di Universitas Internasional Batam (2025–sekarang) dan lulusan Rekayasa Perangkat Lunak (RPL) SMK Negeri 7 Batam (rata-rata 89,15). Fokus utama saya adalah Full-Stack Product Engineering—mencakup perancangan API GraphQL/REST, pemodelan database PostgreSQL, keamanan autentikasi, antarmuka interaktif, hingga deployment VPS Linux mandiri. Menjalani kerja penuh waktu sambil kuliah malam membentuk kebiasaan kerja saya agar selalu rapi, teliti terhadap data, patuh SOP, dan tuntas sampai tahap produksi.`
- **Profile Photo:** `[PLACEHOLDER — Fallback ke monogram FK sampai foto diunggah di Sanity /studio]`

---

## 2. Projects / Selected Case Studies

### Case Study 01 (Flagship): YNG Apparel — Custom Streetwear & DTF Studio OS (2026)
- **Slug:** `yng-apparel-studio-os`
- **Role:**
  - **EN:** `Project Manager, Lead Full-Stack Engineer & DevOps (Team of 5)`
  - **ID:** `Project Manager, Lead Full-Stack Engineer & DevOps (Tim 5 Orang)`
- **Deployment Status:** `maintenance` *(Live URL `https://yngapparel.web.id` — menunggu pemulihan jaringan penyedia VPS; Repo GitHub `https://github.com/Nimbluue/YNGApparel` bersifat Private, tersedia atas permintaan rekruter)*
- **Tagline:**
  - **EN:** `End-to-end custom streetwear storefront, exact pricing matrix engine, and 5-stage production OS.`
  - **ID:** `Platform storefront streetwear kustom, mesin kalkulasi matriks harga presisi, dan Studio OS produksi 5 tahap.`
- **Problem:**
  - **EN:** `A local DTF printing and custom streetwear studio in Batam relied on manual quoting from complex PDF price tables (17 fabrics × 23 sizes × 8 DTF print areas), while design files, payment proofs, and production updates were scattered across WhatsApp and spreadsheets with zero audit trail.`
  - **ID:** `UMKM studio sablon DTF & custom streetwear di Batam sebelumnya menghitung penawaran secara manual dari tabel PDF pricelist kompleks (17 jenis bahan × 23 ukuran × 8 area sablon DTF), sementara file desain, bukti bayar, dan progres produksi tersebar di WhatsApp serta spreadsheet tanpa audit trail.`
- **Solution (Two-Sided Platform):**
  1. **Customer Storefront & Custom Lab:** Katalog 79 model, *Size Guide* interaktif, kalkulator *Exact Pricelist Matrix* (grosir otomatis ≥12 pcs, kunci DP 70%, 7 item *add-on*), ongkir zona otomatis, *Web Push notifications*, pelacakan pesanan 5 tahap.
  2. **Internal Studio OS (Admin):** Kanban produksi 5 tahap, cetak SPK PDF A4 tanpa harga untuk *workshop*, unggah foto QC, editor matriks harga & *Live Preview* beranda, laporan omzet bersih + ekspor CSV, *Multi-Superadmin*, dan *Audit Log*.
- **Key Engineering Decisions:**
  1. **100% GraphQL Core + Isolated Binary Endpoints:** 16 modul layanan *frontend* berjalan di `/graphql` (Apollo Server v5), sedangkan 7 endpoint `/api` diisolasi khusus untuk *multipart upload* (desain/bukti transfer/QC) dan *binary stream* (PDF SPK/CSV) agar *payload* JSON tetap ringan.
  2. **Shared Pricing Engine (`@yng/shared`) & Anti-Tampering:** Mengonversi 1.078 sel harga aktif (dari 1.233 total sel) ke paket monorepo bersama; seluruh total, diskon grosir ≥12 pcs, dan syarat minimal *Extra* selalu diverifikasi ulang di *server-side*.
  3. **Instant JWT Revocation (`token_version`) & Audit Logs:** Mengatasi sifat *stateless* JWT dengan menaikkan `token_version` di DB saat peran staf berubah/dinonaktifkan, proteksi anti-penonaktifan *Superadmin* aktif terakhir, serta pencatatan otomatis ke `audit_logs` (waktu WIB & IP).
  4. **Decoupled Cloud DB + Self-Hosted VPS:** Memisahkan PostgreSQL & Storage (Supabase) dari VPS Ubuntu (NGINX + PM2) agar data tetap aman dan mudah dimigrasi/dipulihkan saat terjadi gangguan jaringan pada *node* VPS.
- **Verified Metrics:**
  - `v1.8.1` — Production Release (41/41 sub-issues, 10/10 live UAT passed)
  - `225 / 225` — Automated Tests Passed (34 test files, 0 lint/TS errors)
  - `47–178 ms` — Production `/graphql` API Latency
  - `38 Tables` — PostgreSQL Schema (17 SQL migrations, 1,078 active pricing cells)
- **Tech Stack:** React, TypeScript, Vite, Tailwind CSS, GSAP, PWA, Web Push (VAPID), Node.js, Express.js, Apollo Server v5, GraphQL, Zod, PDFKit, PostgreSQL (Supabase), JWT, bcrypt, Google OAuth 2.0, Cloudflare Turnstile, Ubuntu VPS, NGINX, SSL/TLS, PM2.

### Case Study 02 (Meta / Craft): `fahdka.my.id` — Personal Studio & Architecture (2026)
- **Slug:** `fahdka-personal-studio`
- **Role:** `Solo Full-Stack Product Engineer & Design Systems Architect`
- **Deployment Status:** `live` (`https://fahdka.my.id`)
- **Tagline:**
  - **EN:** `Bilingual dual-theme personal studio engineered with 60fps spring interactions and owner-only headless CMS.`
  - **ID:** `Personal studio dwibahasa dual-theme dengan interaksi spring 60fps dan headless CMS khusus pemilik.`
- **Focus Highlights (diisi metrik Lighthouse & arsitektur aktual setelah MVP deploy):**
  - Dual-theme CSS token system (Obsidian / Porcelain + Gemini Blue Aurora + Luminous Gold Glow).
  - Isolasi route `/studio` dari middleware `next-intl` + HMAC-verified On-Demand Revalidation.
  - Anti-scraping server-side redirect untuk WhatsApp & server-only Resend + Turnstile contact pipeline.
  - `[PLACEHOLDER — Tambahkan skor Lighthouse aktual setelah deploy Fase 1]`

---

## 3. Pendidikan, Organisasi & Pengalaman

### Education
- **Universitas Internasional Batam (UIB)** — S1 Teknologi Informasi *(2025–Sekarang)*, Batam, Indonesia.
- **SMK Negeri 7 Batam** — Rekayasa Perangkat Lunak / Software Engineering *(2022–2025, Nilai Rata-Rata: 89,15)*, Batam, Indonesia.

### Campus Leadership & Organizations
- **Sekretaris 2 — HMPS TI UIB** *(2026)*: Mengelola administrasi dan dokumentasi himpunan, termasuk peran Sekretaris 2 dan penyusunan LPJ *Funday Program Studi Teknologi Informasi 2026* (Pantai Melayu, Batam, Nov 2026).
- **Anggota Divisi Research & Training — HMPS TI UIB** *(`[PLACEHOLDER — Lengkapi periode pasti di Sanity]`)*: Pengembangan keterampilan dan proyek teknis IT pada bidang **Web** dan **IoT**.
- **Public Information & Documentation Officer — Paskibra (LASKOBAR) SMK Negeri 7 Batam** *(Sep 2023–Okt 2024)*: Mengelola dokumentasi kegiatan, pengarsipan data administratif, dan koordinasi komunikasi lintas divisi.

### Work & Internship Experience
- **Admin Warehouse (Full-Time) — PT Kiens Kapupon Internasional** *(Mei 2026–Sekarang)*: Mengelola pencatatan stok harian via sistem internal & Microsoft Excel, *stock opname* rutin, penerbitan Surat Jalan (*Delivery Order*), verifikasi faktur, dan kepatuhan SOP—dijalankan paralel dengan kuliah malam S1 TI.
- **Content Creator (PKL / Internship) — PT Inovasi Muda Kreatif** *(Penempatan PT Kiens Kapupon Internasional, Okt 2024–Apr 2025)*: Memproduksi konten promosi digital sesuai pedoman brand dan jadwal produksi perusahaan.

---

## 4. Certifications Awal (Seed untuk MVP — Gambar diunggah lewat `/studio`)

1. **TOEIC — Score 695** | English Learning Centre, Universitas Internasional Batam (UIB) | `Apr 2026` | Category: `language_general` | Featured: `true` | Image: `[PLACEHOLDER]`
2. **Skill Competency Examination (UKK) — Software Engineering (Highly Competent)** | SMK Negeri 7 Batam | `Okt 2024` | Category: `web_engineering` | Featured: `true` | Image: `[PLACEHOLDER]`
3. **IT & Networking Certifications** | Cisco Networking Academy | `Digital Certificate` | Category: `cloud_devops` | Featured: `true` | Image: `[PLACEHOLDER]`
4. **Practical Work / Internship Certificate (PKL)** | PT Inovasi Muda Kreatif | `Apr 2025` | Category: `language_general` | Featured: `true` | Image: `[PLACEHOLDER]`
- *(Slot tambahan via `/studio`: jalur belajar **Dicoding / IDCamp AI Engineer** & **AWS Academy** setelah file sertifikat siap diunggah.)*

---

## 5. Honest Tech Stack

- **Core Stack:**
  - *Frontend:* React, TypeScript, JavaScript, HTML/CSS, Tailwind CSS, Vite
  - *Backend & API:* Node.js, Express.js, GraphQL (Apollo Server v5), Zod
  - *Database & Tools:* PostgreSQL (Supabase), SQL, Git/GitHub, Beekeeper Studio
  - *Infra & Auth:* Linux VPS (Ubuntu), NGINX Reverse Proxy, SSL/TLS (Let's Encrypt), PM2, JWT, bcrypt, Cloudflare Turnstile
- **Familiar / Exploring:**
  - *Modern Web & Motion:* Next.js (App Router), Motion (Framer Motion), GSAP, Lenis, Sanity CMS
  - *AI, Cloud & Others:* Python, AI & Machine Learning Fundamentals (Dicoding/IDCamp), Cloud Computing Fundamentals (AWS Academy), PHP, Cisco Networking Basics, IoT, Automated Testing

---

## 6. Blog Categories (Fase 2)
1. **Frontend Craft & Motion** (`frontend-craft-motion`)
2. **Backend & System Architecture** (`backend-system-architecture`)
3. **DevOps & Production Ops** (`devops-production-ops`)
4. **AI, Cloud & Engineering Logs** (`ai-cloud-engineering-logs`)

---

## 7. Kontak, Tautan Sosial & CV
- **Contact Form Receiver (Server Env Only):** `CONTACT_RECEIVER_EMAIL=fahdka.06@gmail.com`
- **Public Links:**
  - GitHub: `https://github.com/Fahdka`
  - LinkedIn: `https://www.linkedin.com/in/fahd-khalaf-raissa-850674387`
  - Instagram: `https://www.instagram.com/fhd.moonc`
  - WhatsApp (Server Redirect `/api/contact/whatsapp`): `+62 815-1045-0444` (Prefilled EN: `"Hi Fahd, I saw your portfolio at fahdka.my.id and would like to discuss..."` / ID: `"Halo Fahd, saya melihat portofolio Anda di fahdka.my.id dan ingin berdiskusi..."`)
- **CV PDF:** `[PLACEHOLDER — Tombol menampilkan status "CV Product Engineer segera diperbarui" hingga file diunggah di Sanity /studio]`
