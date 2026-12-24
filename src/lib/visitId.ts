// Who is visiting, for the admin "Ziyaretler" tab. Two random ids kept in the
// browser's localStorage (no cookie, nothing personal):
//  - visitor: stays the same on every return, so one person is counted once
//  - visit: shared by all tabs, renewed after 30 minutes without activity
// They are sent together as "<visitor>.<visit>" in the existing "sid" field.

const VISITOR_KEY = "vu_vid";
const VISIT_KEY = "vu_visit";
const IDLE_MS = 30 * 60 * 1000;

export type VisitSource = { ref?: string; utmSource?: string; utmMedium?: string; utmCampaign?: string };
type StoredVisit = { s: string; last: number; landed: boolean; src: VisitSource };

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

const readVisit = (): StoredVisit | null => {
  try {
    const v = JSON.parse(localStorage.getItem(VISIT_KEY) || "null");
    return v && typeof v.s === "string" && Date.now() - Number(v.last) < IDLE_MS ? v : null;
  } catch {
    return null;
  }
};

// Where the visit came from, read once when the visit starts
const readSource = (): VisitSource => {
  try {
    const url = new URL(window.location.href);
    let ref = "";
    try {
      const r = document.referrer ? new URL(document.referrer) : null;
      if (r && r.host !== window.location.host) ref = r.host.replace(/^www\./, "");
    } catch {}
    return {
      ref,
      utmSource: url.searchParams.get("utm_source") || "",
      utmMedium: url.searchParams.get("utm_medium") || "",
      utmCampaign: url.searchParams.get("utm_campaign") || "",
    };
  } catch {
    return {};
  }
};

export type CurrentVisit = { sid: string; landing: boolean; src: VisitSource };

/** The visitor turned visit recording off on the privacy page (kept in this browser). */
const OFF_KEY = "vu_no_track";

export function trackingOff(): boolean {
  try {
    return localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return true;
  }
}

export function setTrackingOff(off: boolean) {
  try {
    if (off) {
      localStorage.setItem(OFF_KEY, "1");
      localStorage.removeItem(VISITOR_KEY);
      localStorage.removeItem(VISIT_KEY);
    } else {
      localStorage.removeItem(OFF_KEY);
    }
  } catch {
    /* storage blocked: nothing is recorded anyway */
  }
}

/** The running visit, started if there is none. null when storage is blocked or recording is off. */
export function currentVisit(): CurrentVisit | null {
  if (trackingOff()) return null;
  try {
    let vid = localStorage.getItem(VISITOR_KEY);
    if (!vid || !/^[a-f0-9]{16}$/.test(vid)) {
      vid = randomHex(8);
      localStorage.setItem(VISITOR_KEY, vid);
    }
    let visit = readVisit();
    if (!visit) visit = { s: randomHex(5), last: Date.now(), landed: false, src: readSource() };
    const landing = !visit.landed;
    visit.last = Date.now();
    visit.landed = true;
    localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
    return { sid: `${vid}.${visit.s}`, landing, src: visit.src || {} };
  } catch {
    return null;
  }
}

/** The running visit if one was already recorded (shopping events); never starts one. */
export function runningVisit(): CurrentVisit | null {
  if (trackingOff()) return null;
  try {
    const vid = localStorage.getItem(VISITOR_KEY);
    const visit = readVisit();
    if (!vid || !visit || !visit.landed) return null;
    visit.last = Date.now();
    localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
    return { sid: `${vid}.${visit.s}`, landing: false, src: visit.src || {} };
  } catch {
    return null;
  }
}
