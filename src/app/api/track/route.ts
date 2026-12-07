import { NextResponse } from "next/server";
import { firebaseConfig } from "@/lib/firebaseConfig";

// Visit tracking for the admin "Ziyaretler" tab. Location comes from Vercel's
// geo headers at city level; the visitor's IP address is never stored. Writes go
// through Firestore's REST API and are validated by firestore.rules.

const BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const KEY = `key=${firebaseConfig.apiKey}`;

// Programs that say what they are in the browser name
const BOT =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|lighthouse|headless|pingdom|uptime|python|curl|wget|httpclient|okhttp|axios|node-fetch|go-http|java\/|scrapy|phantom|selenium|puppeteer|playwright|bytespider|petal|semrush|ahrefs|mj12|dotbot|gptbot|claude|perplexity|ccbot|dataforseo|scanner|monitor/i;

// Networks of data centres and cloud providers (Vercel's x-vercel-ip-as-number).
// People browse from home and mobile networks; visits from these are servers.
const SERVER_NETWORKS = new Set([
  "16509", "14618", "8987", // Amazon
  "15169", "396982", "19527", // Google
  "8075", "8068", // Microsoft
  "45102", "37963", // Alibaba
  "45090", "132203", "133478", // Tencent
  "136907", "55990", "63727", // Huawei Cloud
  "38365", "55967", // Baidu
  "396986", "138699", // ByteDance
  "14061", // DigitalOcean
  "16276", // OVH
  "24940", "213230", // Hetzner
  "63949", // Linode / Akamai cloud
  "20473", // Vultr
  "31898", // Oracle Cloud
  "51167", // Contabo
  "12876", // Scaleway
  "9009", "60068", "212238", // M247, CDN77/Datacamp (VPN and proxy hosts)
  "53667", "36352", "62240", // FranTech, ColoCrossing, Clouvider
]);

/** Requests that cannot be a person looking at the site in a browser */
const notAPerson = (req: Request) => {
  const ua = req.headers.get("user-agent") || "";
  if (ua.length < 20 || BOT.test(ua)) return true;
  // Every browser sends its languages; scripts usually do not
  if (!req.headers.get("accept-language")) return true;
  // Sent by browsers: the call must come from our own pages
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return true;
  return SERVER_NETWORKS.has(req.headers.get("x-vercel-ip-as-number") || "");
};

const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
const header = (req: Request, name: string) => {
  const v = req.headers.get(name) || "";
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

// A short trace of the connection, so the same person in two browsers (Instagram's
// own browser and Safari, say) is counted once. The address itself is never stored:
// it is mixed with the day, a salt and the device family, hashed and cut short, so
// the trace changes every day and cannot be turned back into an address.
const connectionTrace = async (req: Request) => {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  if (!ip) return "";
  const ua = req.headers.get("user-agent") || "";
  const family = /iphone|ipad|ipod/i.test(ua) ? "ios" : /android/i.test(ua) ? "android" : /mac os/i.test(ua) ? "mac" : /windows/i.test(ua) ? "win" : "other";
  const day = new Date().toISOString().slice(0, 10);
  const salt = process.env.TRACK_SALT || firebaseConfig.projectId;
  const data = new TextEncoder().encode(`${day}|${salt}|${ip}|${family}`);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return Array.from(hash.slice(0, 5), (b) => b.toString(16).padStart(2, "0")).join("");
};

export async function POST(request: Request) {
  if (notAPerson(request)) return new NextResponse(null, { status: 204 });

  let body: any;
  try {
    body = JSON.parse(await request.text()); // sendBeacon posts text/plain
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  // A view ended: store how long it was visible
  if (body?.t === "leave") {
    const id = str(body.id, 40);
    const seconds = Math.min(14400, Math.max(0, Math.round(Number(body.seconds) || 0)));
    if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
    const res = await fetch(`${BASE}/pageviews/${id}?${KEY}&updateMask.fieldPaths=seconds&currentDocument.exists=true`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { seconds: { integerValue: String(seconds) } } }),
    });
    return new NextResponse(null, { status: res.ok ? 204 : 202 });
  }

  if (body?.t !== "view") return NextResponse.json({ error: "bad type" }, { status: 400 });

  // "<visitor>.<visit>" from the browser; the server adds the connection trace
  const fromBrowser = str(body.sid, 40).split(".").slice(0, 2).join(".");
  if (!/^[A-Za-z0-9.]{8,28}$/.test(fromBrowser)) return NextResponse.json({ error: "bad sid" }, { status: 400 });
  const trace = fromBrowser.includes(".") ? await connectionTrace(request).catch(() => "") : "";
  const sid = trace ? `${fromBrowser}.${trace}` : fromBrowser;
  const device = ["mobile", "tablet", "desktop"].includes(body.device) ? body.device : "desktop";
  const fields = {
    sid: { stringValue: sid },
    path: { stringValue: str(body.path, 200) },
    productId: { stringValue: str(body.productId, 80) },
    seconds: { integerValue: "0" },
    country: { stringValue: header(request, "x-vercel-ip-country").slice(0, 8) },
    region: { stringValue: header(request, "x-vercel-ip-country-region").slice(0, 60) },
    city: { stringValue: header(request, "x-vercel-ip-city").slice(0, 80) },
    device: { stringValue: device },
    ref: { stringValue: str(body.ref, 120) },
    utmSource: { stringValue: str(body.utmSource, 60) },
    utmMedium: { stringValue: str(body.utmMedium, 60) },
    utmCampaign: { stringValue: str(body.utmCampaign, 80) },
    lang: { stringValue: str(body.lang, 5) },
    landing: { booleanValue: body.landing === true },
  };

  // Random document id; "at" is set to the server's time in the same write
  const id = Array.from(crypto.getRandomValues(new Uint8Array(15)), (b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[b % 62]).join("");
  const name = `projects/${firebaseConfig.projectId}/databases/(default)/documents/pageviews/${id}`;
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents:commit?${KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      writes: [
        {
          update: { name, fields },
          currentDocument: { exists: false },
          updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
        },
      ],
    }),
  });

  if (!res.ok) {
    console.warn("track view failed", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "store failed" }, { status: 502 });
  }
  return NextResponse.json({ id });
}
