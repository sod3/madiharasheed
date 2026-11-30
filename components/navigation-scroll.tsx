"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

function startAtTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.querySelector<HTMLElement>("main[tabindex='-1']")?.focus({ preventScroll: true });
}

export function NavigationScroll() {
  const pathname = usePathname();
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

  return null;
}
