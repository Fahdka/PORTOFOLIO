import type {
  BlogCategory,
  BlogPortableTextNode,
  BlogPost,
  PortableTextCodeBlock,
  PortableTextTextBlock,
} from "@/types/portfolio";

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  {
    id: "category-frontend-craft-motion",
    slug: "frontend-craft-motion",
    title: {
      en: "Frontend Craft & Motion",
      id: "Frontend Craft & Motion",
    },
    description: {
      en: "UI craft, dual-theme design systems, accessibility, and 60fps interaction notes.",
      id: "Catatan seputar craft UI, design system dual-theme, aksesibilitas, dan interaksi 60fps.",
    },
    accentColor: "gold",
  },
  {
    id: "category-backend-system-architecture",
    slug: "backend-system-architecture",
    title: {
      en: "Backend & System Architecture",
      id: "Backend & System Architecture",
    },
    description: {
      en: "API modeling, GraphQL/REST trade-offs, PostgreSQL schemas, and auth security.",
      id: "Pemodelan API, trade-off GraphQL/REST, skema PostgreSQL, dan keamanan autentikasi.",
    },
    accentColor: "blue",
  },
  {
    id: "category-devops-production-ops",
    slug: "devops-production-ops",
    title: {
      en: "DevOps & Production Ops",
      id: "DevOps & Production Ops",
    },
    description: {
      en: "Self-hosted Linux VPS, NGINX, SSL/TLS, PM2, CI/CD, and incident recovery.",
      id: "VPS Linux mandiri, NGINX, SSL/TLS, PM2, CI/CD, dan pemulihan insiden produksi.",
    },
    accentColor: "neutral",
  },
  {
    id: "category-ai-cloud-engineering-logs",
    slug: "ai-cloud-engineering-logs",
    title: {
      en: "AI, Cloud & Engineering Logs",
      id: "AI, Cloud & Engineering Logs",
    },
    description: {
      en: "Learning logs covering AI/ML fundamentals, AWS cloud architecture, and product notes.",
      id: "Catatan belajar seputar dasar AI/ML, arsitektur cloud AWS, dan rekayasa produk.",
    },
    accentColor: "blue",
  },
];

function block(
  key: string,
  text: string,
  style: PortableTextTextBlock["style"] = "normal",
  listItem?: "bullet" | "number"
): PortableTextTextBlock {
  return {
    _type: "block",
    _key: key,
    style,
    ...(listItem ? { listItem, level: 1 } : {}),
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `${key}-s1`,
        text,
        marks: [],
      },
    ],
  };
}

function richBlock(
  key: string,
  parts: Array<{ text: string; marks?: string[] }>,
  style: PortableTextTextBlock["style"] = "normal",
  listItem?: "bullet" | "number"
): PortableTextTextBlock {
  return {
    _type: "block",
    _key: key,
    style,
    ...(listItem ? { listItem, level: 1 } : {}),
    markDefs: [],
    children: parts.map((part, index) => ({
      _type: "span",
      _key: `${key}-s${index + 1}`,
      text: part.text,
      marks: part.marks ?? [],
    })),
  };
}

function codeBlock(
  key: string,
  language: string,
  filename: string,
  code: string
): PortableTextCodeBlock {
  return {
    _type: "codeBlock",
    _key: key,
    language,
    filename,
    code,
  };
}

const POST_1_CATEGORY = BLOG_CATEGORIES[1]; // Backend & System Architecture
const POST_2_CATEGORY = BLOG_CATEGORIES[2]; // DevOps & Production Ops

const post1EnBody: BlogPortableTextNode[] = [
  richBlock("p1e-intro", [
    {
      text: "When building ",
    },
    { text: "fahdka.my.id", marks: ["code"] },
    {
      text: ", the hardest constraint was not visual polish—it was making sure a bilingual (",
    },
    { text: "EN / ID", marks: ["code"] },
    {
      text: ") Next.js 16 portfolio, an embedded Sanity Studio, and on-demand cache invalidation could coexist cleanly without route collisions or stale content.",
    },
  ]),
  block(
    "p1e-h2-isolation",
    "Isolating /studio and /api from Localization",
    "h2"
  ),
  richBlock("p1e-p-isolation", [
    { text: "In Next.js 16, request interception uses the " },
    { text: "src/proxy.ts", marks: ["code"] },
    {
      text: " convention. Any request matching the localization middleware gets negotiated to ",
    },
    { text: "/en", marks: ["code"] },
    { text: " or " },
    { text: "/id", marks: ["code"] },
    {
      text: ". If Sanity Studio or webhook routes fall inside that matcher, Studio assets fail to resolve and webhook signatures never reach their handler.",
    },
  ]),
  codeBlock(
    "p1e-code-proxy",
    "typescript",
    "src/proxy.ts",
    `import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|studio|.*\\\\..*).*)"],
};`
  ),
  block(
    "p1e-quote-1",
    "Treat localization as an explicit boundary: every user-facing route lives under src/app/[locale], while operational routes (/studio, /api) live at the root.",
    "blockquote"
  ),
  block(
    "p1e-h2-adapter",
    "Bilingual Data Layer with Graceful Fallback",
    "h2"
  ),
  richBlock("p1e-p-adapter", [
    {
      text: "Instead of scattering Sanity queries across React components or pulling in a heavy translation plugin inside Studio, we model localized fields as plain objects (",
    },
    { text: "{ en: string, id: string }", marks: ["code"] },
    {
      text: ") and route every read through a single server-side adapter: ",
    },
    { text: "src/lib/content.ts", marks: ["code"] },
    {
      text: ". Combined with Next.js 16 Cache Components (",
    },
    { text: '"use cache"', marks: ["code"] },
    {
      text: "), each domain slice carries an explicit cache lifetime and tag.",
    },
  ]),
  codeBlock(
    "p1e-code-content",
    "typescript",
    "src/lib/content.ts",
    `import { cacheLife, cacheTag } from "next/cache";

export async function getBlogPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", \`post:\${slug}\`);

  if (sanityClient) {
    const raw = await sanityClient.fetch(POST_BY_SLUG_QUERY, { slug });
    if (raw) {
      const mapped = mapBlogPost(raw);
      if (mapped) return mapped;
    }
  }

  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}`
  ),
  block("p1e-h3-benefits", "Why keep local fallback data?", "h3"),
  block(
    "p1e-li-1",
    "Cold builds and preview branches still render complete bilingual pages even before CMS tokens are configured.",
    "normal",
    "bullet"
  ),
  block(
    "p1e-li-2",
    "Schema changes stay strictly typed against shared TypeScript interfaces in src/types/portfolio.ts.",
    "normal",
    "bullet"
  ),
  block(
    "p1e-li-3",
    "Transient Sanity API hiccups fall back gracefully instead of turning a recruiter's visit into a 500 error page.",
    "normal",
    "bullet"
  ),
  block(
    "p1e-h2-webhook",
    "HMAC-Verified On-Demand Revalidation",
    "h2"
  ),
  richBlock("p1e-p-webhook", [
    {
      text: "Time-based caching alone means edits in Studio can sit stale for hours. By wiring a Sanity webhook to ",
    },
    { text: "POST /api/revalidate", marks: ["code"] },
    { text: " and verifying the request signature with " },
    { text: "parseBody", marks: ["code"] },
    { text: " from " },
    { text: "next-sanity/webhook", marks: ["code"] },
    {
      text: ", we only purge the exact cache tag belonging to the modified document type.",
    },
  ]),
  codeBlock(
    "p1e-code-revalidate",
    "typescript",
    "src/app/api/revalidate/route.ts",
    `import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Missing secret" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody(request, secret);
  if (!isValidSignature || !body?._type) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (body._type === "post") {
    revalidateTag("posts", { expire: 0 });
    const slug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    if (slug) revalidateTag(\`post:\${slug}\`, { expire: 0 });
  }

  return NextResponse.json({ revalidated: true, type: body._type });
}`
  ),
  block("p1e-h2-takeaways", "Practical Takeaways", "h2"),
  block(
    "p1e-outro",
    "Combining explicit route isolation, tagged Cache Components, and HMAC-verified webhooks gives you static-like read speed with near-instant editorial updates. The secret lives strictly in server environment variables, while public pages stay completely unaware of CMS credentials."
  ),
];

const post1IdBody: BlogPortableTextNode[] = [
  richBlock("p1i-intro", [
    { text: "Saat membangun " },
    { text: "fahdka.my.id", marks: ["code"] },
    {
      text: ", tantangan utamanya bukan sekadar tampilan visual—melainkan memastikan portofolio dwibahasa (",
    },
    { text: "EN / ID", marks: ["code"] },
    {
      text: ") berbasis Next.js 16, Sanity Embedded Studio, dan invalidasi cache on-demand bisa berjalan berdampingan tanpa tabrakan route ataupun konten basi.",
    },
  ]),
  block(
    "p1i-h2-isolation",
    "Isolasi /studio dan /api dari Lokalisasi",
    "h2"
  ),
  richBlock("p1i-p-isolation", [
    { text: "Di Next.js 16, intersepsi request menggunakan konvensi " },
    { text: "src/proxy.ts", marks: ["code"] },
    {
      text: ". Setiap path yang cocok dengan matcher middleware akan diarahkan ke prefix ",
    },
    { text: "/en", marks: ["code"] },
    { text: " atau " },
    { text: "/id", marks: ["code"] },
    {
      text: ". Jika route Sanity Studio atau webhook ikut tertangkap, aset Studio gagal dimuat dan signature webhook tidak pernah sampai ke handler.",
    },
  ]),
  codeBlock(
    "p1i-code-proxy",
    "typescript",
    "src/proxy.ts",
    `import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|studio|.*\\\\..*).*)"],
};`
  ),
  block(
    "p1i-quote-1",
    "Jadikan lokalisasi sebagai batas arsitektur eksplisit: seluruh halaman publik berada di src/app/[locale], sedangkan route operasional (/studio, /api) berada di root.",
    "blockquote"
  ),
  block(
    "p1i-h2-adapter",
    "Layer Data Dwibahasa dengan Fallback Lokal",
    "h2"
  ),
  richBlock("p1i-p-adapter", [
    {
      text: "Daripada menyebar query Sanity langsung di dalam komponen UI atau memasang plugin translasi berat di Studio, seluruh field dwibahasa dimodelkan sebagai objek sederhana (",
    },
    { text: "{ en: string, id: string }", marks: ["code"] },
    {
      text: ") dan dibaca melalui satu adapter server: ",
    },
    { text: "src/lib/content.ts", marks: ["code"] },
    {
      text: ". Dengan Cache Components Next.js 16 (",
    },
    { text: '"use cache"', marks: ["code"] },
    {
      text: "), setiap domain data memiliki durasi cache dan tag yang terukur.",
    },
  ]),
  codeBlock(
    "p1i-code-content",
    "typescript",
    "src/lib/content.ts",
    `import { cacheLife, cacheTag } from "next/cache";

export async function getBlogPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", \`post:\${slug}\`);

  if (sanityClient) {
    const raw = await sanityClient.fetch(POST_BY_SLUG_QUERY, { slug });
    if (raw) {
      const mapped = mapBlogPost(raw);
      if (mapped) return mapped;
    }
  }

  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}`
  ),
  block("p1i-h3-benefits", "Mengapa fallback lokal tetap dipertahankan?", "h3"),
  block(
    "p1i-li-1",
    "Build awal dan preview branch tetap menampilkan halaman dwibahasa utuh meski env CMS belum diisi.",
    "normal",
    "bullet"
  ),
  block(
    "p1i-li-2",
    "Perubahan skema tetap divalidasi oleh interface TypeScript ketat di src/types/portfolio.ts.",
    "normal",
    "bullet"
  ),
  block(
    "p1i-li-3",
    "Saat koneksi Sanity mengalami gangguan sesaat, pengunjung tetap melihat konten yang rapi alih-alih halaman error 500.",
    "normal",
    "bullet"
  ),
  block(
    "p1i-h2-webhook",
    "On-Demand Revalidation dengan Verifikasi HMAC",
    "h2"
  ),
  richBlock("p1i-p-webhook", [
    {
      text: "Mengandalkan cache berbasis waktu saja membuat perubahan dari Studio bisa tertunda berjam-jam. Dengan menghubungkan webhook Sanity ke ",
    },
    { text: "POST /api/revalidate", marks: ["code"] },
    { text: " lalu memverifikasi tanda tangan HMAC melalui " },
    { text: "parseBody", marks: ["code"] },
    { text: " dari " },
    { text: "next-sanity/webhook", marks: ["code"] },
    {
      text: ", hanya tag cache dokumen terkait yang dibersihkan.",
    },
  ]),
  codeBlock(
    "p1i-code-revalidate",
    "typescript",
    "src/app/api/revalidate/route.ts",
    `import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Missing secret" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody(request, secret);
  if (!isValidSignature || !body?._type) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (body._type === "post") {
    revalidateTag("posts", { expire: 0 });
    const slug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    if (slug) revalidateTag(\`post:\${slug}\`, { expire: 0 });
  }

  return NextResponse.json({ revalidated: true, type: body._type });
}`
  ),
  block("p1i-h2-takeaways", "Kesimpulan Praktis", "h2"),
  block(
    "p1i-outro",
    "Perpaduan isolasi route eksplisit, Cache Components bertag, dan webhook terverifikasi HMAC menghasilkan kecepatan baca layaknya situs statis dengan pembaruan konten yang hampir instan. Secret webhook hanya hidup di environment server, sementara halaman publik tetap bersih dari kredensial CMS."
  ),
];

const post2EnBody: BlogPortableTextNode[] = [
  richBlock("p2e-intro", [
    {
      text: "A public portfolio contact section is an immediate magnet for spam bots and email/phone scrapers. On ",
    },
    { text: "fahdka.my.id", marks: ["code"] },
    {
      text: ", the entire contact flow runs serverless using Next.js Server Actions, ",
    },
    { text: "Zod", marks: ["code"] },
    { text: ", " },
    { text: "Resend", marks: ["code"] },
    { text: ", " },
    { text: "Cloudflare Turnstile", marks: ["code"] },
    {
      text: ", and a dedicated redirect endpoint so sensitive contact details never appear in public HTML.",
    },
  ]),
  block(
    "p2e-h2-defense",
    "Defense in Depth Before Sending Mail",
    "h2"
  ),
  block(
    "p2e-p-defense",
    "Every form submission passes through three independent gates inside the Server Action before Resend is ever invoked:"
  ),
  block(
    "p2e-li-1",
    "Honeypot field: a visually hidden input ignored by humans; if populated by a bot, the action returns silently without calling external APIs.",
    "normal",
    "number"
  ),
  block(
    "p2e-li-2",
    "Strict Zod schema: enforces minimum lengths, valid email syntax, and trims unexpected whitespace on both client UX and server boundary.",
    "normal",
    "number"
  ),
  block(
    "p2e-li-3",
    "Server-side Turnstile verification: sends the client challenge token alongside the server-only secret to Cloudflare siteverify.",
    "normal",
    "number"
  ),
  codeBlock(
    "p2e-code-zod",
    "typescript",
    "src/actions/contact.ts",
    `import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(), // Honeypot field
  turnstileToken: z.string().optional(),
});`
  ),
  block(
    "p2e-h2-turnstile",
    "Verifying Cloudflare Turnstile on the Server",
    "h2"
  ),
  richBlock("p2e-p-turnstile", [
    {
      text: "Client-side CAPTCHA widgets alone are easy to bypass if the Server Action never validates the issued token. Keep ",
    },
    { text: "TURNSTILE_SECRET_KEY", marks: ["code"] },
    {
      text: " strictly out of ",
    },
    { text: "NEXT_PUBLIC_*", marks: ["code"] },
    {
      text: " and verify every submission directly against Cloudflare's API.",
    },
  ]),
  codeBlock(
    "p2e-code-turnstile",
    "typescript",
    "src/lib/turnstile.ts",
    `export async function verifyTurnstileToken(token: string | undefined) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true; // Only bypassed in unconfigured local dev
  if (!token) return false;

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    }
  );

  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean };
  return Boolean(result.success);
}`
  ),
  block(
    "p2e-h2-whatsapp",
    "Anti-Scraping Redirect for WhatsApp",
    "h2"
  ),
  richBlock("p2e-p-whatsapp", [
    {
      text: "Rendering a raw ",
    },
    { text: "wa.me/628...", marks: ["code"] },
    {
      text: " link in JSX exposes a phone number to automated scrapers forever. Instead, public buttons point to ",
    },
    { text: "/api/contact/whatsapp?locale=en", marks: ["code"] },
    {
      text: ", which reads the destination number from server-only env vars and issues a temporary ",
    },
    { text: "307", marks: ["code"] },
    {
      text: " redirect with a localized greeting.",
    },
  ]),
  codeBlock(
    "p2e-code-wa",
    "typescript",
    "src/app/api/contact/whatsapp/route.ts",
    `import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const phone = process.env.WHATSAPP_NUMBER?.replace(/\\D/g, "");
  if (!phone) {
    return NextResponse.json({ error: "Unavailable" }, { status: 404 });
  }

  const locale = request.nextUrl.searchParams.get("locale") === "id" ? "id" : "en";
  const text =
    locale === "id"
      ? "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id..."
      : "Hi Fahd, I saw your portfolio at fahdka.my.id...";

  const target = \`https://wa.me/\${phone}?text=\${encodeURIComponent(text)}\`;
  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}`
  ),
  block(
    "p2e-quote",
    "Never put receiver emails, API write keys, or private phone numbers inside NEXT_PUBLIC_* variables—assume anything sent to the browser is permanently public.",
    "blockquote"
  ),
  block("p2e-h3-checklist", "Production Hardening Checklist", "h3"),
  block(
    "p2e-chk-1",
    "Keep RESEND_API_KEY, CONTACT_RECEIVER_EMAIL, TURNSTILE_SECRET_KEY, and WHATSAPP_NUMBER strictly server-only.",
    "normal",
    "bullet"
  ),
  block(
    "p2e-chk-2",
    "Return user-friendly translated errors instead of leaking raw provider stack traces.",
    "normal",
    "bullet"
  ),
  block(
    "p2e-chk-3",
    "Add Cache-Control: no-store on redirect handlers so phone numbers are not frozen in shared proxies.",
    "normal",
    "bullet"
  ),
];

const post2IdBody: BlogPortableTextNode[] = [
  richBlock("p2i-intro", [
    {
      text: "Halaman kontak pada portofolio publik selalu menjadi sasaran bot spam dan scraper email maupun nomor telepon. Pada ",
    },
    { text: "fahdka.my.id", marks: ["code"] },
    {
      text: ", seluruh alur kontak berjalan secara serverless memakai Next.js Server Actions, ",
    },
    { text: "Zod", marks: ["code"] },
    { text: ", " },
    { text: "Resend", marks: ["code"] },
    { text: ", " },
    { text: "Cloudflare Turnstile", marks: ["code"] },
    {
      text: ", serta endpoint redirect khusus agar data sensitif tidak pernah muncul mentah di HTML publik.",
    },
  ]),
  block(
    "p2i-h2-defense",
    "Pertahanan Berlapis Sebelum Email Dikirim",
    "h2"
  ),
  block(
    "p2i-p-defense",
    "Setiap pengiriman formulir melewati tiga gerbang independen di dalam Server Action sebelum Resend dipanggil:"
  ),
  block(
    "p2i-li-1",
    "Kolom honeypot: input tersembunyi yang diabaikan pengguna manusia; jika diisi bot, action langsung berhenti tanpa memanggil API eksternal.",
    "normal",
    "number"
  ),
  block(
    "p2i-li-2",
    "Skema Zod ketat: membatasi panjang minimum/maksimum dan memvalidasi format email di sisi klien maupun batas server.",
    "normal",
    "number"
  ),
  block(
    "p2i-li-3",
    "Verifikasi Turnstile server-side: mengirim token tantangan bersama secret server ke endpoint siteverify Cloudflare.",
    "normal",
    "number"
  ),
  codeBlock(
    "p2i-code-zod",
    "typescript",
    "src/actions/contact.ts",
    `import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(), // Honeypot field
  turnstileToken: z.string().optional(),
});`
  ),
  block(
    "p2i-h2-turnstile",
    "Verifikasi Cloudflare Turnstile di Sisi Server",
    "h2"
  ),
  richBlock("p2i-p-turnstile", [
    {
      text: "Widget anti-bot di sisi klien mudah dilewati apabila Server Action tidak memvalidasi tokennya. Pastikan ",
    },
    { text: "TURNSTILE_SECRET_KEY", marks: ["code"] },
    { text: " tidak pernah memakai prefix " },
    { text: "NEXT_PUBLIC_*", marks: ["code"] },
    {
      text: " dan selalu verifikasi langsung ke API Cloudflare.",
    },
  ]),
  codeBlock(
    "p2i-code-turnstile",
    "typescript",
    "src/lib/turnstile.ts",
    `export async function verifyTurnstileToken(token: string | undefined) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true; // Hanya dilewati pada dev lokal tanpa env
  if (!token) return false;

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    }
  );

  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean };
  return Boolean(result.success);
}`
  ),
  block(
    "p2i-h2-whatsapp",
    "Redirect Anti-Scraping untuk WhatsApp",
    "h2"
  ),
  richBlock("p2i-p-whatsapp", [
    { text: "Menampilkan tautan mentah " },
    { text: "wa.me/628...", marks: ["code"] },
    {
      text: " di JSX akan mengekspos nomor telepon ke bot scraper selamanya. Sebagai gantinya, tombol publik mengarah ke ",
    },
    { text: "/api/contact/whatsapp?locale=id", marks: ["code"] },
    {
      text: ", yang membaca nomor tujuan dari env server dan mengembalikan redirect sementara ",
    },
    { text: "307", marks: ["code"] },
    {
      text: " lengkap dengan pesan pembuka dwibahasa.",
    },
  ]),
  codeBlock(
    "p2i-code-wa",
    "typescript",
    "src/app/api/contact/whatsapp/route.ts",
    `import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const phone = process.env.WHATSAPP_NUMBER?.replace(/\\D/g, "");
  if (!phone) {
    return NextResponse.json({ error: "Unavailable" }, { status: 404 });
  }

  const locale = request.nextUrl.searchParams.get("locale") === "id" ? "id" : "en";
  const text =
    locale === "id"
      ? "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id..."
      : "Hi Fahd, I saw your portfolio at fahdka.my.id...";

  const target = \`https://wa.me/\${phone}?text=\${encodeURIComponent(text)}\`;
  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}`
  ),
  block(
    "p2i-quote",
    "Jangan pernah menaruh email penerima form, token write, atau nomor pribadi di variabel NEXT_PUBLIC_*—anggap apa pun yang dikirim ke browser selalu terbuka untuk publik.",
    "blockquote"
  ),
  block("p2i-h3-checklist", "Checklist Hardening Produksi", "h3"),
  block(
    "p2i-chk-1",
    "Simpan RESEND_API_KEY, CONTACT_RECEIVER_EMAIL, TURNSTILE_SECRET_KEY, dan WHATSAPP_NUMBER khusus di env server.",
    "normal",
    "bullet"
  ),
  block(
    "p2i-chk-2",
    "Kembalikan pesan error dwibahasa yang ramah alih-alih membocorkan stack trace provider.",
    "normal",
    "bullet"
  ),
  block(
    "p2i-chk-3",
    "Pasang header Cache-Control: no-store pada handler redirect agar URL tujuan tidak ter-cache di proxy publik.",
    "normal",
    "bullet"
  ),
];

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    id: "post-nextjs-16-bilingual-sanity-revalidation",
    slug: "nextjs-16-bilingual-sanity-revalidation",
    title: {
      en: "Dual-Language Architecture & On-Demand Revalidation in Next.js 16 + Sanity",
      id: "Arsitektur Dual-Language & On-Demand Revalidation di Next.js 16 + Sanity",
    },
    status: "published",
    featured: true,
    publishedAt: "2026-12-18T09:00:00.000Z",
    category: POST_1_CATEGORY,
    tags: ["Next.js 16", "Sanity CMS", "next-intl", "Caching"],
    coverImage: null,
    excerpt: {
      en: "How fahdka.my.id isolates Sanity Embedded Studio from bilingual routing, layers Cache Components with local fallbacks, and purges tags instantly via HMAC webhooks.",
      id: "Bagaimana fahdka.my.id mengisolasi Sanity Embedded Studio dari routing dwibahasa, memadukan Cache Components dengan fallback lokal, dan mem-purge tag via webhook HMAC.",
    },
    body: {
      en: post1EnBody,
      id: post1IdBody,
    },
    readingTimeMinutes: {
      en: 5,
      id: 5,
    },
  },
  {
    id: "post-securing-serverless-contact-pipeline",
    slug: "securing-serverless-contact-pipeline",
    title: {
      en: "Securing a Serverless Contact Pipeline: Resend, Turnstile, & Anti-Scraping",
      id: "Mengamankan Pipeline Kontak Serverless: Resend, Turnstile, & Anti-Scraping",
    },
    status: "published",
    featured: false,
    publishedAt: "2026-12-12T10:30:00.000Z",
    category: POST_2_CATEGORY,
    tags: ["Security", "Server Actions", "Turnstile", "Resend"],
    coverImage: null,
    excerpt: {
      en: "A practical defense-in-depth blueprint for public contact forms using Zod validation, honeypots, Cloudflare Turnstile verification, and zero-exposure WhatsApp redirects.",
      id: "Cetak biru pertahanan berlapis untuk formulir kontak publik dengan validasi Zod, honeypot, verifikasi Cloudflare Turnstile, dan redirect WhatsApp anti-scraping.",
    },
    body: {
      en: post2EnBody,
      id: post2IdBody,
    },
    readingTimeMinutes: {
      en: 5,
      id: 5,
    },
  },
];
