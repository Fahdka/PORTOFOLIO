# Design System Specification
## Visual Direction: Interactive / Playful Craftsmanship (Hybrid Dual-Theme)
**Visual References:** `docs/mockups/dark-mode.jpg` (Default) & `docs/mockups/light-mode.jpg`

---

## 1. Color Architecture (Aturan 60–30–10)

Gunakan CSS Custom Properties pada `src/app/globals.css` yang terhubung dengan Tailwind CSS v4 (`@theme inline`) dan `@wrksz/themes` (`attribute="class"`).

### Dark Mode (Default — `.dark` / `:root`)
| Peran | Token CSS | Hex / Value | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Canvas (60%)** | `--bg-canvas` | `#07090F` | Latar utama halaman (Deep Obsidian) |
| **Surface Elevated** | `--bg-surface` | `#0D111C` | Permukaan kartu proyek, modal, navbar |
| **Surface Glass** | `--bg-glass` | `rgba(13, 17, 28, 0.72)` | Floating pill navbar (`backdrop-blur-md`) |
| **Grid & Hairline** | `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Architectural grid `+` & border pasif |
| **Text Primary** | `--text-primary` | `#F8FAFC` | Headline & teks utama |
| **Text Secondary** | `--text-muted` | `#94A3B8` | Subheadline, metadata, deskripsi |
| **Energy Accent (30%)** | `--blue-start / --blue-mid / --blue-end` | `#2563EB` → `#3B82F6` → `#60A5FA` | Aurora glow ala Gemini di balik Hero & gradient cursor |
| **Luminous Gold (10%)** | `--gold-core / --gold-bright` | `#D4AF37` / `#F5D061` | Badge role, CTA `Let's Build →`, border hover aktif, micro-sparkles |
| **Gold Outer Glow** | `--glow-gold` | `0 0 24px rgba(245, 208, 97, 0.28), 0 0 4px rgba(212, 175, 55, 0.45)` | Efek bloom lembut pada elemen interaktif aktif |

### Light Mode (`.light`)
| Peran | Token CSS | Hex / Value | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Canvas (60%)** | `--bg-canvas` | `#FAF9F6` | Warm Porcelain White (nyaman dibaca lama) |
| **Surface Elevated** | `--bg-surface` | `#FFFFFF` | Kartu proyek terangkat dengan shadow halus |
| **Surface Glass** | `--bg-glass` | `rgba(255, 255, 255, 0.78)` | Floating pill navbar (`backdrop-blur-md`) |
| **Grid & Hairline** | `--border-subtle` | `rgba(15, 23, 42, 0.08)` | Architectural grid `+` & border pasif |
| **Text Primary** | `--text-primary` | `#0B0F19` | Headline & teks utama (Obsidian Ink) |
| **Text Secondary** | `--text-muted` | `#475569` | Metadata & deskripsi |
| **Energy Accent (30%)** | `--blue-aurora` | `rgba(59, 130, 246, 0.22)` → `rgba(96, 165, 250, 0.08)` | Aura biru lembut di balik Hero |
| **Luminous Gold (10%)** | `--gold-core / --gold-text` | `#C89B2B` / `#785609` | Badge & CTA kontras tinggi (WCAG AA compliant di latar terang) |
| **Gold Outer Glow** | `--glow-gold` | `0 4px 20px rgba(212, 175, 55, 0.25)` | Efek halo hangat pada CTA & kartu aktif |

---

## 2. Tipografi (`next/font/google`)

- **Display & Headings:** `Plus Jakarta Sans` atau `Space Grotesk` (weight 600, 700, 800; `letter-spacing: -0.03em` untuk Hero H1).
- **Body / Reading (Case Studies & Blog):** `Inter` (weight 400, 500, 600; `line-height: 1.7` pada artikel panjang, lebar baca maksimal `68ch`).
- **Technical Metadata / Code / Index (`01 //`, `[React]`):** `JetBrains Mono` (weight 400, 500) untuk nomor kasus, *tech pills*, metrik, dan blok kode.

---

## 3. Background & Architectural Texture

- **Grid Latar:** Pola grid arsitektural tipis (`48px × 48px`) dengan titik silang `+` kecil di persimpangan (menggunakan CSS `background-image` SVG inline ringan, bukan puluhan elemen DOM).
- **Gemini Blue Aurora:** Maksimal 1–2 lapisan `radial-gradient` dengan `will-change: transform` atau blur statis terkomposit agar tidak membebani GPU mobile.

---

## 4. Motion, Pointer & Interaction Tokens

- **Library Utama:** `motion/react` (Framer Motion generasi terbaru) + `lenis/react` (smooth scroll). Gunakan `gsap` + `@gsap/react` (`useGSAP`) **hanya** jika ada koreografi *scroll-pinning* yang tidak efisien di Motion.
- **Spring Presets:**
  - `snappy`: `{ type: "spring", stiffness: 420, damping: 30, mass: 0.8 }` (tombol, *magnetic hover*, *toggle*).
  - `smooth`: `{ type: "spring", stiffness: 220, damping: 28, mass: 1 }` (kartu melurus dari `-4°`/`+3°` ke `0°`, modal).
  - `cursor`: `{ type: "spring", stiffness: 500, damping: 38, mass: 0.4 }` (*custom magnetic cursor*).
- **Custom Magnetic Pointer Rules:**
  - Hanya di-mount bila `window.matchMedia("(pointer: fine)").matches` dan `!prefersReducedMotion`.
  - State kontekstual via `data-cursor` attribute:
    - Default: titik halus dengan cincin tipis.
    - `data-cursor="case"`: berubah menjadi *pill* gradien biru → emas bertuliskan `Explore Case →` (EN) / `Lihat Studi Kasus →` (ID).
    - `data-cursor="view"`: `Preview →` (untuk Lightbox sertifikat).
- **Playful Card Craft:**
  - Pada viewport `lg` (≥1024px): kartu proyek unggulan dapat memiliki kemiringan awal halus (`-2.5deg` / `+2deg`), lalu melurus ke `0deg` + `translateY(-4px)` + *luminous gold border shimmer* saat *hover/focus*.
  - Pada mobile/tablet (`<1024px`): seluruh kartu tetap lurus (`0deg`) dalam *stack* rapi untuk stabilitas *scrolling* dan keterbacaan.
- **Interactive Lab Widget:**
  - Wajib di-load menggunakan `next/dynamic(..., { ssr: false })` + `IntersectionObserver` (hanya aktif saat masuk *viewport*) agar LCP Hero tetap < 1.8s.
