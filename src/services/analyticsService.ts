import { collection, getDocs, limit, orderBy, query, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { isEventPath } from "@/lib/trackEvent";

export interface PageView {
  id: string;
  sid: string;
  path: string;
  productId: string;
  at: Date;
  seconds: number;
  country: string;
  region: string;
  city: string;
  device: "mobile" | "tablet" | "desktop";
  ref: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  lang: string;
  landing: boolean;
}

export interface Visit {
  /** Unique key of this visit (not the stored id: one visit can span several tabs and browsers) */
  sid: string;
  /** Same person across visits (records before 7 Dec 2026 have one id per browser tab) */
  visitor: string;
  /** How many visits this person made in the loaded range, this one included, counted from the oldest */
  visitNo: number;
  /** One page, under 3 seconds, nothing done: a bot or an accidental tap */
  suspect: boolean;
  start: Date;
  end: Date;
  views: PageView[]; // real page views, oldest first
  events: PageView[]; // shopping events (add to cart, checkout steps, errors), oldest first
  seconds: number;
  country: string;
  region: string;
  city: string;
  device: PageView["device"];
  source: string;
  campaign: string;
  lang: string;
}

const MAX_VIEWS = 5000;

// A loaded range is kept for 5 minutes, so switching ranges or coming back to the tab
// doesn't read thousands of records from Firestore again
const CACHE_MS = 5 * 60 * 1000;
const cache = new Map<number, { at: number; views: PageView[] }>();

/** Page views since `days` days ago, newest first (admin only, per firestore.rules).
 *  `fresh` skips the 5 minute cache (the refresh button). */
export const fetchPageViews = async (days: number, fresh = false): Promise<PageView[]> => {
  const hit = cache.get(days);
  if (!fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.views;
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));
  const snap = await getDocs(
    query(collection(db, "pageviews"), where("at", ">=", Timestamp.fromDate(since)), orderBy("at", "desc"), limit(MAX_VIEWS))
  );
  const views = snap.docs.map((d) => {
    const x = d.data();
    return {
      id: d.id,
      sid: x.sid || "",
      path: x.path || "/",
      productId: x.productId || "",
      at: x.at?.toDate?.() ?? new Date(0),
      seconds: Number(x.seconds) || 0,
      country: x.country || "",
      region: x.region || "",
      city: x.city || "",
      device: x.device || "desktop",
      ref: x.ref || "",
      utmSource: x.utmSource || "",
      utmMedium: x.utmMedium || "",
      utmCampaign: x.utmCampaign || "",
      lang: x.lang || "",
      landing: !!x.landing,
    } as PageView;
  });
  cache.set(days, { at: Date.now(), views });
  return views;
};

export const sourceLabel = (v: Pick<PageView, "utmSource" | "ref">) => {
  const s = (v.utmSource || v.ref || "").toLowerCase();
  if (!s) return "Doğrudan";
  if (s.includes("instagram") || s === "ig") return "Instagram";
  if (s.includes("google")) return "Google";
  if (s.includes("facebook") || s === "fb") return "Facebook";
  if (s.includes("whatsapp") || s === "wa") return "WhatsApp";
  if (s.includes("etsy")) return "Etsy";
  if (s.includes("bing")) return "Bing";
  if (s.includes("yandex")) return "Yandex";
  if (s.includes("tiktok")) return "TikTok";
  return v.utmSource || v.ref;
};

const IDLE_MS = 30 * 60 * 1000;

/**
 * Groups views into visits, newest visit first.
 *
 * A visit id is "<visitor>.<visit>.<connection>": the visitor id lives in the browser,
 * the connection trace is a daily hash made on the server. Records that share either
 * belong to one person, so the same phone in Instagram's browser and in Safari, or in
 * several tabs, is one person. A person's records are one visit until 30 minutes pass
 * without activity. Records before 7 Dec 2026 only have one id per browser tab.
 */
export const groupVisits = (views: PageView[]): Visit[] => {
  // Union of the ids that belong together
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let root = k;
    while (parent.get(root) !== undefined && parent.get(root) !== root) root = parent.get(root)!;
    parent.set(k, root);
    return root;
  };
  const keyOf = (sid: string) => {
    const [vid, , trace] = sid.split(".");
    return { v: "v:" + vid, t: trace ? "t:" + trace : "" }; // the trace already differs per day
  };
  for (const v of views) {
    const { v: a, t } = keyOf(v.sid);
    if (!parent.has(a)) parent.set(a, a);
    if (t) {
      if (!parent.has(t)) parent.set(t, t);
      const ra = find(a);
      const rt = find(t);
      if (ra !== rt) parent.set(ra, rt);
    }
  }

  const byPerson = new Map<string, PageView[]>();
  for (const v of views) {
    const person = find(keyOf(v.sid).v);
    const list = byPerson.get(person);
    if (list) list.push(v);
    else byPerson.set(person, [v]);
  }

  const visits: Visit[] = [];
  byPerson.forEach((all, person) => {
    all.sort((a, b) => a.at.getTime() - b.at.getTime());
    // Split where the person was away for 30 minutes
    const chunks: PageView[][] = [];
    for (const v of all) {
      const last = chunks[chunks.length - 1];
      const prev = last?.[last.length - 1];
      if (prev && v.at.getTime() - (prev.at.getTime() + prev.seconds * 1000) < IDLE_MS) last.push(v);
      else chunks.push([v]);
    }
    chunks.forEach((list, i) => {
      const first = list.find((v) => v.landing) || list.find((v) => !isEventPath(v.path)) || list[0];
      const seconds = list.reduce((n, v) => n + v.seconds, 0);
      const pages = list.filter((v) => !isEventPath(v.path)).length;
      visits.push({
        sid: `${person}@${list[0].at.getTime()}`,
        visitor: person,
        visitNo: i + 1,
        suspect: pages <= 1 && pages === list.length && seconds < 3,
        start: list[0].at,
        end: list[list.length - 1].at,
        views: list.filter((v) => !isEventPath(v.path)),
        events: list.filter((v) => isEventPath(v.path)),
        seconds,
        country: first.country,
        region: first.region,
        city: first.city,
        device: first.device,
        source: sourceLabel(first),
        campaign: first.utmCampaign,
        lang: first.lang,
      });
    });
  });
  return visits.sort((a, b) => b.start.getTime() - a.start.getTime());
};

/** Tracked link for sharing a product, so visits from it show up as a campaign. */
export const campaignLink = (productId: string, source: "instagram" | "whatsapp" | "facebook", campaign: string) => {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://veyselustam.com";
  const medium = source === "whatsapp" ? "messaging" : "social";
  const params = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign });
  return `${origin}/product/${encodeURIComponent(productId)}?${params}`;
};
