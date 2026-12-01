import { listStoredProducts } from "@/lib/seo";

// The product list for shop visitors. Reading it from Firestore costs one read per
// product, so Vercel's CDN keeps the answer for 10 minutes and visitors share it.
// While a new copy can't be read (e.g. daily quota used up) the old one is served.
// Admins don't use this: their screens listen to Firestore directly.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await listStoredProducts({ cache: "no-store" });
    return Response.json(
      { products },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" } }
    );
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
