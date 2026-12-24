import { listStoredProducts } from "@/lib/seo";

// The product list for shop visitors. Reading it from Firestore costs one read per
// product (200+), and the free plan has a daily limit, so one copy is kept for
// 30 minutes: in this server instance, and on Vercel's CDN. The instance copy covers
// requests coming through different CDN regions. While a new copy can't be read
// (e.g. daily quota used up) the old one is served.
// Admins don't use this: their screens listen to Firestore directly.
export const dynamic = "force-dynamic";

const TTL_SECONDS = 30 * 60;

// Anyone can open this address: hidden pieces only say that they are hidden (the shop
// needs that to leave out its built-in copy), and the owner's notes stay out of it.
const forVisitors = (all: Awaited<ReturnType<typeof listStoredProducts>>) =>
  all.map((p) => {
    if (p.isActive === false) return { id: p.id, isActive: false } as (typeof all)[number];
    const { brief, needsPolish, originalUrl, lastOrderId, ...shown } = p as any;
    return shown as (typeof all)[number];
  });

let copy: { at: number; products: Awaited<ReturnType<typeof listStoredProducts>> } | null = null;
let pending: Promise<void> | null = null;

const refresh = () =>
  (pending ??= listStoredProducts({ cache: "no-store" })
    .then((products) => {
      copy = { at: Date.now(), products: forVisitors(products) };
    })
    .finally(() => {
      pending = null;
    }));

const age = () => (copy ? (Date.now() - copy.at) / 1000 : Infinity);

export async function GET() {
  if (age() >= TTL_SECONDS) await refresh().catch(() => {});
  if (!copy) {
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  // The CDN keeps it only for what is left of the 30 minutes, so the two don't add up
  const left = Math.max(60, Math.round(TTL_SECONDS - age()));
  return Response.json(
    { products: copy.products },
    { headers: { "Cache-Control": `public, max-age=0, s-maxage=${left}, stale-while-revalidate=86400` } }
  );
}
