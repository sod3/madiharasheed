"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

function startAtTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.querySelector<HTMLElement>("main[tabindex='-1']")?.focus({ preventScroll: true });
}

const prefetched = new Set<string>();

export function NavigationScroll() {
  const pathname = usePathname();
  const router = useRouter();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    const restoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    const restorePage = (event: PageTransitionEvent) => {
      if (event.persisted && !window.location.hash) startAtTop();
    };
    window.addEventListener("pageshow", restorePage);
    return () => {
      window.removeEventListener("pageshow", restorePage);
      window.history.scrollRestoration = restoration;
    };
  }, []);

  useLayoutEffect(() => {
    if (pathname === previousPath.current) return;
    previousPath.current = pathname;
    if (!window.location.hash) startAtTop();
  }, [pathname]);

  useEffect(() => {
    const warmLink = (target: EventTarget | null) => {
      const anchor = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!anchor) return;
      const raw = anchor.getAttribute("href");
      if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/admin") || raw.startsWith("/api")) {
        return;
      }
      const clean = raw.split("#")[0] || "/";
      if (clean === pathname || prefetched.has(clean)) return;
      prefetched.add(clean);
      router.prefetch(clean);
    };

    const onPointerOver = (e: PointerEvent) => warmLink(e.target);
    const onTouchStart = (e: TouchEvent) => warmLink(e.target);
    const onFocusIn = (e: FocusEvent) => warmLink(e.target);

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("focusin", onFocusIn, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [pathname, router]);

  return null;
}
