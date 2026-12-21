# Sanity CMS Architecture & Schema Specification

## 1. Strategi Multi-Bahasa (ID / EN) & Query
Gunakan reusable object types (`localizedString`, `localizedText`, `localizedBlockContent`) daripada plugin berat agar skema stabil dan mudah di-query.

```ts
// Helper field pattern
// { id: string, en: string }
// Contoh GROQ fallback: "title": coalesce(title[$locale], title.en, title.id)
```

---

## 2. Daftar Dokumen & Skema

### A. `siteSettings` (Singleton Document — `_id: "siteSettings"`)
Mengelola seluruh konfigurasi global tanpa sentuh kode:
- `availabilityStatus`: `localizedString` (contoh EN: `"Available for Projects & Internships"`)
- `isAvailable`: `boolean` (mengatur warna indikator hijau/kuning di navbar)
- `heroHeadline`: `string` (`"FAHD KHALAF RAISSA"`)
- `heroBadge`: `localizedString` (`"FULL-STACK PRODUCT ENGINEER"`)
- `heroSubheadline`: `localizedText`
- `aboutBio`: `localizedBlockContent`
- `profileImage`: `image` (hotspot enabled, opsional — fallback ke monogram `FK`)
- `publicEmail`: `string`
- `showPublicEmail`: `boolean`
- `whatsappDefaultMessage`: `localizedString`
- `showWhatsappButton`: `boolean` *(Catatan: nomor WA aktual dapat diletakkan di env server `WHATSAPP_NUMBER` untuk zero-exposure di dataset publik, atau field private dengan server read token)*
- `socialLinks`: `array` of `{ platform: 'github' | 'linkedin' | 'instagram' | 'x' | 'other', label: string, url: url, priority: 'primary' | 'secondary' }`
- `cvFileId`: `file` (accept: `.pdf`, label: CV Bahasa Indonesia)
- `cvFileEn`: `file` (accept: `.pdf`, label: CV English)
- `showCvButton`: `boolean`
- `cvPlaceholderNote`: `localizedString` (tampil saat file CV belum diunggah)

### B. `project` (Case Studies)
- `title`: `localizedString` (required)
- `slug`: `slug` (required, unique)
- `indexNumber`: `string` (contoh: `"01"`, `"02"`)
- `tagline`: `localizedString`
- `featured`: `boolean`
- `order`: `number`
- `year`: `string`
- `role`: `localizedString`
- `teamContext`: `localizedString` (mis. `"Team of 5"` / `"Solo Project"`)
- `deploymentStatus`: `string` (`"live"` | `"maintenance"` | `"demo_on_request"` | `"internal"`)
- `liveUrl`: `url` (opsional)
- `repoUrl`: `url` (opsional)
- `isPrivateRepo`: `boolean`
- `coverImage`: `image` (alt text bilingual)
- `gallery`: `array` of `image` (with localized caption)
- `techStack`: `array` of `string`
- `metrics`: `array` of `{ value: string, label: localizedString }` (contoh: `"225/225"`, `"Automated Tests Passed"`)
- `problem`: `localizedBlockContent`
- `solution`: `localizedBlockContent`
- `architectureDecisions`: `array` of `{ title: localizedString, description: localizedText }`
- `outcomes`: `localizedBlockContent`

### C. `experience` (Pendidikan, Organisasi, & Pengalaman Kerja)
- `category`: `string` (`"education"` | `"organization"` | `"work"`)
- `title`: `localizedString` (Jabatan / Jurusan)
- `organization`: `string` (Nama institusi/perusahaan)
- `location`: `string`
- `startDate`: `string` (contoh: `"2026-05"`)
- `endDate`: `string` (kosongkan jika `isCurrent: true`)
- `isCurrent`: `boolean`
- `highlights`: `array` of `localizedString` (maks 3–4 poin ringkas)
- `order`: `number`

### D. `certification` (Sertifikasi, Bootcamp & Coursework)
- `title`: `localizedString` (required)
- `issuer`: `string` (required)
- `category`: `string` (`"web_engineering"` | `"ai_ml"` | `"cloud_devops"` | `"language_general"`)
- `issueDate`: `string` (contoh: `"Apr 2026"`)
- `expiryDate`: `string` (opsional)
- `certificateImage`: `image` (opsional; mendukung preview Lightbox)
- `credentialUrl`: `url` (opsional)
- `credentialId`: `string` (opsional)
- `featured`: `boolean`
- `order`: `number`

### E. `category` (Kategori Blog Dinamis — Fase 2)
- `title`: `localizedString`
- `slug`: `slug`
- `description`: `localizedText`
- `accentColor`: `string` (`"blue"` | `"gold"` | `"neutral"`)

### F. `post` (Blog / Catatan Teknis — Fase 2)
- `title`: `localizedString`
- `slug`: `slug`
- `status`: `string` (`"draft"` | `"published"`)
- `featured`: `boolean`
- `publishedAt`: `datetime`
- `category`: `reference` -> `category`
- `tags`: `array` of `string`
- `coverImage`: `image`
- `excerpt`: `localizedText`
- `body`: `localizedBlockContent` (termasuk custom block `codeBlock` dengan `language`, `filename`, `code`)
- *(Estimasi waktu baca dihitung otomatis saat render/query berdasarkan jumlah kata)*

### G. `skillGroup` (Opsional / Bagian dari `siteSettings`)
- Memisahkan `tier: "core" | "exploring"` dan `domain: "frontend" | "backend" | "database" | "infra" | "ai_cloud"` agar daftar tech stack tetap mudah diperbarui seiring pertumbuhan skill.

---

## 3. On-Demand Revalidation & Security Map

- **Webhook Endpoint:** `POST /api/revalidate`
- **Verifikasi:** Menggunakan `parseBody` dari `next-sanity/webhook` dengan `process.env.SANITY_REVALIDATE_SECRET`.
- **Cache Tags Mapping:**
  - `siteSettings` → `revalidateTag("siteSettings")`
  - `project` → `revalidateTag("projects")` + `revalidateTag(\`project:\${slug}\`)`
  - `experience` → `revalidateTag("experiences")`
  - `certification` → `revalidateTag("certifications")`
  - `post` / `category` → `revalidateTag("posts")` + `revalidateTag(\`post:\${slug}\`)`
- **Routing Guard:** `src/app/studio/[[...tool]]/page.tsx` wajib berada di luar `[locale]` dan dikecualikan pada `matcher` di `src/middleware.ts`.
