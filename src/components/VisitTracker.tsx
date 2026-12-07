"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/lib/locale";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { currentVisit } from "@/lib/visitId";

// Records each page view for the admin "Ziyaretler" tab: path, product, source,
// device and how long the page was actually visible. No cookies; random ids in
// localStorage tell one visitor and one visit apart (src/lib/visitId.ts). Admin
// browsing is not counted.
//
// A view is recorded only once the visitor does something (moves the mouse, touches,
// scrolls the wheel, types) or keeps the page visible for 5 seconds. Automated browsers that load a
// page and leave are therefore never written. The time is saved while the page is
// open too, so a lost "leave" message no longer shows a real visit as 0 seconds.

const HUMAN_AFTER_MS = 5000;
const HUMAN_EVENTS = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel"] as const;
// Visible seconds at which the running total is saved
const SAVE_AT = [10, 30, 60, 120, 240, 480, 900];

const deviceType = () => {
  const w = Math.min(window.screen?.width || window.innerWidth, window.innerWidth);
  return w < 768 ? "mobile" : w < 1100 ? "tablet" : "desktop";
};

export default function VisitTracker() {
  const pathname = usePathname();
  const { isAdmin, adminChecked } = useAuth();
  const { language } = useLanguage();

  const view = useRef<{ id: string | null; visibleMs: number; since: number | null; sent: boolean }>({
    id: null,
    visibleMs: 0,
    since: null,
    sent: false,
  });

  useEffect(() => {
    if (!adminChecked || isAdmin || !pathname || pathname.startsWith("/admin")) return;

    // Automated browsers (Selenium, Puppeteer, Playwright) announce themselves here
    if (navigator.webdriver) return;

    const current = { id: null as string | null, visibleMs: 0, since: document.visibilityState === "visible" ? Date.now() : null, sent: false };
    view.current = current;

    const seconds = () => Math.round((current.visibleMs + (current.since ? Date.now() - current.since : 0)) / 1000);
    const save = (last: boolean) => {
      if (!current.id) return;
      const payload = JSON.stringify({ t: "leave", id: current.id, seconds: seconds() });
      if (!last || !navigator.sendBeacon?.("/api/track", payload)) {
        fetch("/api/track", { method: "POST", body: payload, keepalive: true }).catch(() => {});
      }
    };
    const flush = () => {
      if (!current.id || current.sent) return;
      current.sent = true;
      save(true);
    };

    // Recording starts with the first sign of a person
    let started = false;
    let gone = false;
    let humanTimer: ReturnType<typeof setTimeout> | null = null;
    const plainPath = stripLocale(pathname);
    const productId = plainPath.startsWith("/product/") ? decodeURIComponent(plainPath.split("/")[2] || "") : "";
    const stopWaiting = () => {
      if (humanTimer) clearTimeout(humanTimer);
      humanTimer = null;
      HUMAN_EVENTS.forEach((e) => window.removeEventListener(e, start));
    };
    function start() {
      if (started) return;
      started = true;
      stopWaiting();
      const visit = currentVisit();
      if (!visit) return;
      fetch("/api/track", {
        method: "POST",
        body: JSON.stringify({
          t: "view",
          sid: visit.sid,
          path: pathname,
          productId,
          device: deviceType(),
          lang: language,
          landing: visit.landing,
          ...visit.src,
        }),
        keepalive: true,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data?.id) return;
          current.id = data.id;
          if (gone) flush(); // left before the record came back
        })
        .catch(() => {});
    }
    const waitForHuman = () => {
      if (started || humanTimer || document.visibilityState !== "visible") return;
      humanTimer = setTimeout(start, Math.max(0, HUMAN_AFTER_MS - seconds() * 1000));
    };
    HUMAN_EVENTS.forEach((e) => window.addEventListener(e, start, { passive: true }));
    waitForHuman();

    let saved = 0;
    const saver = setInterval(() => {
      if (!current.id || !current.since || saved >= SAVE_AT.length || seconds() < SAVE_AT[saved]) return;
      while (saved < SAVE_AT.length && seconds() >= SAVE_AT[saved]) saved++;
      save(false);
    }, 5000);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (current.since) current.visibleMs += Date.now() - current.since;
        current.since = null;
        if (humanTimer) clearTimeout(humanTimer);
        humanTimer = null;
        flush();
        current.sent = false; // a later hide/leave sends the updated total again
      } else {
        current.since = Date.now();
        waitForHuman();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      stopWaiting();
      clearInterval(saver);
      gone = true;
      if (current.since) current.visibleMs += Date.now() - current.since;
      current.since = null;
      flush();
    };
    // language is read once per view; changing it shouldn't count as a new view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, adminChecked, isAdmin]);

  return null;
}
