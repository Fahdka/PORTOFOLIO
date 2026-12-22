# Security Architecture & Hardening Guide — `fahdka.my.id`

Dokumen ini merangkum arsitektur **Defense-in-Depth** yang diterapkan pada portofolio & personal studio `fahdka.my.id` (Next.js 16 + Sanity v7 + Resend + Cloudflare Turnstile), trade-off teknis yang disengaja, serta checklist operasional produksi untuk pemilik situs.

---

## 1. Defense-in-Depth Architecture Flow

Seluruh permintaan publik melewati beberapa lapisan pertahanan independen sebelum menyentuh layanan backend atau mengirimkan email:

```mermaid
flowchart TD
    A["Browser (Public Visitor / Recruiter / Studio Owner)"] --> B["Cloudflare Edge (DNS, SSL/TLS, WAF Rate Limit & Turnstile)"]
    B --> C["Next.js Security Headers & Route-Scoped CSP (next.config.ts)"]
    C --> D["Next.js Proxy / Route Isolation (src/proxy.ts)"]
    D --> E["Centralized Rate Limiter + Progressive Lockout (src/lib/rate-limit.ts)"]
    E -->|"429 + Retry-After"| A
    E -->|"Allowed"| F["Pre-Parse Guards (Content-Type 415, Streamed Byte Cap 413)"]
    F --> G["Schema Validation, Honeypot & Input Sanitizer (Zod + src/lib/sanitize.ts)"]
    G --> H["Cryptographic / External Verification (Turnstile siteverify / Sanity HMAC)"]
    H --> I["Downstream Services (Resend HTML-Escaped Email / Sanity revalidateTag / Locked wa.me Redirect)"]
```

---

## 2. Implemented Security Controls

### 2.1 Centralized Rate Limiting & Progressive Lockout (`src/lib/rate-limit.ts`)

| Bucket | Endpoint / Action | Sliding Window Limit | Lockout Cooldown | Response on Exceed |
| --- | --- | --- | --- | --- |
| `contact` | `submitContactAction` (`src/actions/contact.ts`) | 5 requests / 10 min | 15 min (`900s`) | `{ ok: false, messageKey: "rateLimited", retryAfterSeconds }` |
| `cvRequest` | `POST /api/cv-request` | 5 requests / 10 min | 15 min (`900s`) | `HTTP 429` + `Retry-After` + `X-RateLimit-*` |
| `whatsapp` | `GET /api/contact/whatsapp` | 20 requests / 1 min | 5 min (`300s`) | `HTTP 429` JSON (no redirect) + `Retry-After` + `X-RateLimit-*` |
| `revalidate` | `POST /api/revalidate` | 30 requests / 1 min | 2 min (`120s`) | `HTTP 429` + `Retry-After` + `X-RateLimit-*` |
| `emailGlobal` | Circuit breaker lintas IP (`contact` + `cvRequest`) | 60 emails / 1 hour | 15 min (`900s`) | `rateLimited` / `HTTP 429` + `Retry-After` sebelum memanggil Resend |

- **Proxy Trust Boundary & Privacy-Preserving Client Key:** Pada Vercel (`VERCEL === "1"`), header `cf-connecting-ip` **tidak dipercaya secara default** untuk mencegah spoofing header pada akses langsung `*.vercel.app` atau domain DNS-only. Urutan default pada Vercel adalah `x-vercel-forwarded-for` → `x-real-ip` → IP pertama `x-forwarded-for` (fallback `"anonymous"`). `cf-connecting-ip` hanya dibaca jika `TRUST_CLOUDFLARE_PROXY === "true"` diaktifkan secara eksplisit (dengan origin terkunci ke Cloudflare). Seluruh IP di-hash dengan **SHA-256 + server salt** (`RATE_LIMIT_SALT` → `SANITY_REVALIDATE_SECRET` → default salt); IP mentah tidak pernah disimpan di memori, Redis, ataupun log.
- **Dual-Backend Adapter (Zero Extra Dependencies):**
  1. **Upstash Redis REST (Opsional / Lintas Instance):** Jika `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` tersedia, limiter menjalankan skrip Lua atomik melalui native `fetch` dengan timeout `1.5s`.
  2. **Bounded In-Memory Fallback (Anti-Eviction Lockout):** Jika Redis tidak dikonfigurasi atau gagal dihubungi, limiter jatuh kembali ke `Map` in-memory berkapasitas terbatas (`2000` entri maksimum). Saat kapasitas penuh, pembersihan 2 tahap menghapus entri kedaluwarsa lalu memprioritaskan eviksi entri non-lockout (`lockedUntil <= now`) terlebih dahulu sehingga flood IP palsu tidak dapat menggusur penalti lockout aktif.

### 2.2 Input Sanitization, Payload Guards, & Injection Hardening

- **Pre-Parse Content-Type, Streaming Body Limits, & Server Action Cap (`src/lib/sanitize.ts`, `next.config.ts`):**
  - `POST /api/cv-request` wajib `Content-Type: application/json` (`415`) dan dibatasi `<= 32 KB` (`413`) melalui pembacaan stream per-chunk (tahan terhadap *chunked transfer* maupun `Content-Length` palsu).
  - `POST /api/revalidate` dibatasi `<= 128 KB` (`413`) sebelum parsing & verifikasi HMAC Sanity, serta menerapkan **replay window ±5 menit** terhadap timestamp `t=<epoch_ms>` pada header `sanity-webhook-signature` (`401` bila kadaluwarsa atau format tidak valid).
  - Next.js Server Actions (`submitContactAction`) dibatasi secara global melalui `experimental.serverActions.bodySizeLimit: "64kb"` di `next.config.ts`.
- **Cloudflare Turnstile Server Verification (`src/lib/turnstile.ts`):**
  - Mengirimkan `remoteip` opsional ke `siteverify` (tanpa mencatat IP mentah) dengan timeout `5s`.
  - Pada mode produksi Vercel (`VERCEL_ENV === "production"`), memverifikasi `result.hostname` terhadap hostname kanonis `NEXT_PUBLIC_SITE_URL` (beserta varian `www.`) agar token lintas domain ditolak.
- **Strict Email HTML Escaping & Header CRLF Stripping:**
  - Seluruh input pengguna (`name`, `email`, `organization`, `subject`, `message`, `purpose`, `cvLanguage`) di-escape penuh (`&`, `<`, `>`, `"`, `'`) via `escapeHtml()` sebelum dimasukkan ke template HTML Resend.
  - Seluruh header email (`subject`, `replyTo`) dibersihkan dari `\r`, `\n`, dan karakter kontrol ASCII via `stripControlChars()`.
- **Anti-Scraping & Open-Redirect Lock on `/api/contact/whatsapp`:**
  - Nomor WhatsApp disimpan hanya di server env (`WHATSAPP_NUMBER`) dan tidak pernah di-render di HTML publik.
  - Tujuan redirect dikunci mutlak pada `https://wa.me/${sanitizedServerPhone}` (memverifikasi `origin` dan `pathname` sebelum redirect).
  - Hanya query parameter dalam allowlist (`context`, `topics`, `stage`, `timeline`, `note`, `locale`) yang dibaca; parameter tak dikenal seperti `redirect=` diabaikan total dan `note` disanitasi dari CRLF/karakter kontrol serta dibatasi panjangnya.
- **Embed, Link, & JSON-LD XSS Hardening:**
  - `parseSafeHttpUrl`, `parseVideoEmbed`, dan `buildFigmaEmbedUrl` (`src/lib/media-embed.ts`) menolak `javascript:`, `data:`, `vbscript:`, karakter kontrol, serta kredensial URL (`user:pass@host`), dan menggunakan **exact hostname allowlist** (`Set`, termasuk `embed.figma.com` untuk prototipe Figma resmi) — bukan `.includes()`.
  - Seluruh URL eksternal dari CMS (`socialLinks`, `liveUrl`, `repoUrl`, `credentialUrl`, `downloads`, `showcaseItems`, dan tautan CV) disanitasi seragam melalui `sanitizeHttpUrl()`.
  - Seluruh `<iframe>` di `project-media-showcase.tsx` menerapkan `referrerPolicy="strict-origin-when-cross-origin"` dan atribut `sandbox` minimal sesuai kebutuhan pemutar resmi.
  - Seluruh tautan eksternal & unduhan memakai `rel="noopener noreferrer"`, dan tautan Portable Text pada blog disanitasi via `sanitizeLinkHref()`.
  - Seluruh `<script type="application/ld+json">` menggunakan `safeJsonLd()` untuk meng-escape `<` → `\u003c`, `>` → `\u003e`, dan `&` → `\u0026`.
  - Toggle `showPublicEmail` pada Sanity dihormati secara konsisten baik di bagian Kontak maupun `CommandPaletteDialog` (tidak mengirimkan fragmen email ke klien saat dimatikan).
- **Client Bundle & Secret Hygiene:**
  - `productionBrowserSourceMaps: false` (`0` berkas `.map` di `.next/static`) dan `poweredByHeader: false`.
  - Tidak ada pemakaian `eval()`, `new Function()`, atau variabel server non-`NEXT_PUBLIC_*` di komponen `"use client"`.

### 2.3 Security Headers, Multimedia-Safe CSP, & Indexing Hygiene (`next.config.ts`)

- **Global Security Headers (`/:path*`):**
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Frame-Options: SAMEORIGIN`
  - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
- **Public Content-Security-Policy (Non-`/studio`):**
  - Mengizinkan aset internal, Cloudflare Turnstile (`challenges.cloudflare.com`), Sanity CDN/API, serta embed multimedia resmi (`youtube-nocookie.com`, `player.vimeo.com`, `www.loom.com`, `www.figma.com`, `embed.figma.com`) tanpa `'unsafe-eval'`, dengan `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, dan `frame-ancestors 'self'`.
  - `upgrade-insecure-requests` hanya ditambahkan saat `process.env.VERCEL === "1"` agar `next start` lokal di `http://localhost` tidak memblokir aset.
- **Studio CSP Override (`/studio/:path*`):**
  - Mengganti CSP publik khusus untuk Sanity Embedded Studio (termasuk `https://*.sanity.io`, `https://*.sanity-cdn.com`, `wss://*.api.sanity.io`, `blob:`, dan avatar OAuth) + `X-Robots-Tag: noindex, nofollow, noarchive`.
- **API Hygiene (`/api/:path*`):**
  - `X-Robots-Tag: noindex, nofollow, noarchive` dan `Cache-Control: no-store`.

---

## 3. Catatan Transparan: Trade-Off CSP `'unsafe-inline'` vs `cacheComponents: true`

Pada situs publik, `script-src` dan `style-src` tetap menyertakan `'unsafe-inline'` secara sadar karena arsitektur performa Next.js 16:

- Situs ini mengaktifkan **`cacheComponents: true`** dan **`partialPrefetching: true`** sehingga seluruh **43 halaman statis** (`○ Static` & `◐ Partial Prerender`) dapat disajikan langsung dari Edge CDN dengan latensi sangat rendah.
- Menerapkan CSP berbasis **nonce per-request** melalui middleware/proxy akan memaksa rendering dinamis di server pada setiap kunjungan halaman dan menggugurkan caching statis pada seluruh 43 rute.
- Sebagai **kontrol kompensasi** atas `'unsafe-inline'`:
  1. `'unsafe-eval'` dilarang keras pada seluruh rute publik.
  2. Seluruh sink HTML terkontrol ketat: JSON-LD melalui `safeJsonLd()`, kode blog melalui Shiki server-side + `escapeHtml()`, email HTML melalui `escapeHtml()`, dan URL embed melalui exact-host allowlist.
  3. `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'self'`, serta `frame-src`/`connect-src` terbatas pada domain tepercaya saja.

---

## 4. Checklist Tindakan Manual Pemilik di Produksi

### 4.1 Aturan Cloudflare WAF Rate Limiting (Direkomendasikan)

Tambahkan aturan Rate Limiting pada dashboard Cloudflare (`Security → WAF → Rate limiting rules`) untuk lapisan edge sebelum menyentuh fungsi serverless Vercel:

1. **Rule 1 — Form & CV Request Protection (`/api/cv-request`)**
   - **Expression:**
     ```text
     (http.request.method eq "POST" and http.request.uri.path eq "/api/cv-request")
     ```
   - **Characteristics:** `IP`
   - **Threshold:** `5 requests per 10 seconds` (atau `10 requests per 1 minute` pada paket Free/Pro)
   - **Action:** `Block` selama `10–15 menit` (atau `Managed Challenge`).

2. **Rule 2 — General API Abuse Guard (`/api/*`)**
   - **Expression:**
     ```text
     (starts_with(http.request.uri.path, "/api/") and not http.request.uri.path eq "/api/revalidate")
     ```
   - **Characteristics:** `IP`
   - **Threshold:** `30 requests per 1 minute`
   - **Action:** `Block` selama `5 menit`.

3. **Rule 3 — Revalidation Endpoint Protection (`/api/revalidate`)**
   - **Expression:**
     ```text
     (http.request.uri.path eq "/api/revalidate" and http.request.method eq "POST")
     ```
   - **Characteristics:** `IP`
   - **Threshold:** `40 requests per 1 minute`
   - **Action:** `Block` selama `2 menit` *(tetap memberi ruang aman bagi publikasi massal Sanity Studio)*.

### 4.2 Aktivasi Opsional Upstash Redis, Salt Dedikasi, & Proxy Flag di Vercel

Secara default rate limiter berjalan dengan bounded in-memory store dan hanya mempercayai header IP edge Vercel (`x-vercel-forwarded-for` / `x-real-ip`). Untuk konsistensi rate limit lintas seluruh instance serverless Vercel (cold start & multi-region):

1. Buat database Redis gratis di [Upstash](https://upstash.com/) (pilih region terdekat ke deployment Vercel, mis. Singapore `ap-southeast-1`).
2. Tambahkan variabel environment server-only berikut di **Vercel → Project Settings → Environment Variables** (Production & Preview):
   - `RATE_LIMIT_SALT` — string acak 32+ byte (`openssl rand -hex 32`)
   - `TRUST_CLOUDFLARE_PROXY` — biarkan `false` (default) kecuali domain dikunci penuh di belakang Cloudflare Orange-Cloud proxy dan akses langsung `*.vercel.app` diblokir
   - `UPSTASH_REDIS_REST_URL` — REST URL dari Upstash Console
   - `UPSTASH_REDIS_REST_TOKEN` — REST Token dari Upstash Console
3. Redeploy agar perubahan aktif. Tanpa variabel tersebut, aplikasi tetap berjalan normal dengan in-memory fallback.

### 4.3 Wajib 2FA pada Seluruh Akun Infrastruktur

Pastikan **Two-Factor Authentication (2FA)** (TOTP app atau hardware passkey/security key) aktif pada seluruh akun berikut:
- [ ] **GitHub** (repository source code)
- [ ] **Vercel** (production hosting & environment secrets)
- [ ] **Sanity.io** (CMS & `/studio` authentication)
- [ ] **Cloudflare** (DNS, WAF, & Turnstile keys)
- [ ] **Resend** (transactional email delivery & domain DKIM/SPF)

### 4.4 Kebersihan Repositori, PII di Dokumentasi, & Prosedur Rotasi Token

- **Temuan Audit Git History:** Tidak ditemukan satu pun file `.env*`, API key (`re_*`, `sk_*`, `ghp_*`), secret Turnstile, atau token Sanity di seluruh riwayat commit. Namun, berkas dokumentasi internal `docs/CONTENT_DATA.md` (commit awal `194b2b1229`) tercatat masih memuat pola nomor telepon pribadi dan alamat email pribadi mentah.
  - **Tindakan yang disarankan:**
    1. Jika repositori GitHub bersifat **Public**, redaksi nomor telepon pribadi & alamat email penerima privat dari `docs/CONTENT_DATA.md`, lalu bersihkan riwayat commit dengan `git filter-repo` atau ubah visibilitas repositori menjadi **Private**.
    2. Jika suatu saat token/secret tidak sengaja ter-commit, **segera rotasi** kredensial terdampak di dashboard penyedia (Resend, Sanity, Cloudflare Turnstile, Upstash), perbarui Vercel Environment Variables, lalu bersihkan riwayat Git.

### 4.5 Pedoman Dataset Publik Sanity, Unggahan Sertifikat, & CV

- **Peringatan Dataset Publik Sanity (`production`):** Karena `NEXT_PUBLIC_SANITY_PROJECT_ID` dan `NEXT_PUBLIC_SANITY_DATASET` bersifat publik di browser, seluruh dokumen yang di-*Publish* dan aset file (`cdn.sanity.io/files/...`) dapat diakses lewat Sanity GROQ API meskipun disembunyikan di UI Next.js:
  - **Field `cvFileId` / `cvFileEn`:** Jangan pernah mengunggah CV versi penuh (*unredacted* berisi nomor HP pribadi/alamat rumah) ke Sanity. Unggah hanya versi teredaksi, atau biarkan kosong agar pengunjung melewati alur terverifikasi **Request Full CV** (`/api/cv-request`).
  - **Field `post.status`:** Memilih `status: "draft"` lalu menekan tombol *Publish* di Sanity Studio hanya menyembunyikan artikel dari UI Next.js, bukan dari API publik Sanity. Gunakan fitur native **Unpublish / Draft** bawaan Sanity Studio untuk naskah yang belum boleh diakses publik.
- Sebelum mengunggah gambar/scan sertifikat ke Sanity Studio (`/studio`):
  - **Sensor/blur** nomor identitas pribadi (NIK, nomor induk mahasiswa/siswa sensitif, tanggal lahir, tanda tangan basah, nomor telepon pribadi, atau kode verifikasi internal yang tidak dimaksudkan untuk publik).
  - Gunakan URL verifikasi resmi penyedia (seperti Credly, Dicoding, AWS, atau portal institusi) bila tersedia, bukan dokumen scan penuh berisi data pribadi.

### 4.6 Pemantauan Dependensi (`npm audit`)

- Pada audit `npm audit --omit=dev`, ditemukan **0 Critical** dan **2 High** (`js-yaml`, `smol-toml`) yang seluruhnya berasal dari rantai dependensi CLI internal **`sanity` → `@sanity/cli` → `@vercel/frameworks`** (tidak dieksekusi oleh permintaan runtime pengunjung situs publik).
- Jangan jalankan `npm audit fix --force` karena akan melakukan downgrade paksa `sanity` ke v5 (breaking change). Pantau rilis minor/patch terbaru `sanity` dan `next-sanity` secara berkala untuk menutup advisory transitif tersebut dengan aman.
