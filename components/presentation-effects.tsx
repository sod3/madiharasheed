"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const idleNavRoutes = ["/about", "/reflections", "/sessions", "/courses", "/contact"];

export function PresentationEffects({ route }: { route: string }) {
  const router = useRouter();

  useEffect(() => {
    const pageHeader = document.querySelector<HTMLElement>("[data-site-header]");
    const progress = pageHeader?.querySelector<HTMLElement>(".site-progress");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const hasArticleProgress = !!document.querySelector(".progress");
    if (progress) progress.hidden = hasArticleProgress;

    let scrollFrame = 0;
    let initFrame = 0;
    let maxScroll = 0;
    let viewportHeight = window.innerHeight;
    let lastScrolled: boolean | null = null;

    function measureExtent() {
      viewportHeight = window.innerHeight;
      maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
      scheduleScroll();
    }

    function updateScroll() {
      scrollFrame = 0;
      const y = window.scrollY;
      const percent = maxScroll > 0 ? Math.max(0, Math.min(1, y / maxScroll)) : 0;
      if (progress && !hasArticleProgress) {
        progress.style.transform = `scaleX(${percent})`;
      }
      const scrolled = y > 12;
      if (scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        pageHeader?.toggleAttribute("data-scrolled", scrolled);
      }
    }

    function scheduleScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }

    const observer = motion.matches && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries, revealObserver) => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            revealObserver.unobserve(target);
            if (motion.matches && !target.matches(":focus-within")) target.classList.add("revealed");
          }
        }, { rootMargin: "0px 0px -18px 0px" })
      : null;

    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureExtent) : null;

    // Keep the initial viewport and deep-linked content immediately readable.
    initFrame = requestAnimationFrame(() => {
      if (observer) {
        document.querySelectorAll(".site-main [data-reveal]").forEach((node) => {
          if (node.getBoundingClientRect().top >= window.innerHeight) observer.observe(node);
        });
      }
      resizeObserver?.observe(document.body);
      measureExtent();
    });

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", measureExtent, { passive: true });

    // Background idle prefetch for top-level navigation routes after TTI window settles.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let prefetchTimer = 0;
    if (!connection?.saveData) {
      prefetchTimer = window.setTimeout(() => {
        const win = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
        const warmNav = () => {
          for (const target of idleNavRoutes) {
            if (target !== route) router.prefetch(target);
          }
        };
        if (win.requestIdleCallback) win.requestIdleCallback(warmNav, { timeout: 2000 });
        else warmNav();
      }, 2800);
    }

    return () => {
      cancelAnimationFrame(initFrame);
      observer?.disconnect();
      resizeObserver?.disconnect();
      cancelAnimationFrame(scrollFrame);
      if (prefetchTimer) window.clearTimeout(prefetchTimer);
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", measureExtent);
    };
  }, [route, router]);
  return null;
}
