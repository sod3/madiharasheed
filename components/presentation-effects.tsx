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
    const wide = window.matchMedia("(min-width: 62rem)");
    const art = document.querySelector<HTMLElement>("[data-hero-art]");
    const hasArticleProgress = !!document.querySelector(".progress");
    if (progress) progress.hidden = hasArticleProgress;

    const animations = new Set<number>();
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
      if (art && motion.matches && wide.matches && y <= viewportHeight) {
        art.style.setProperty("--cover-shift", Math.min(y * 0.065, 19).toFixed(2) + "px");
      }
    }

    function scheduleScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (!motion.matches) continue;
          target.classList.add("revealed");
          const value = target.querySelector<HTMLElement>("[data-count]");
          const final = value?.dataset.count?.match(/^(\d+)(\+?)$/);
          if (!value || !final) continue;
          const goal = Number(final[1]);
          const started = performance.now();
          let frame = 0;
          function tick(time: number) {
            animations.delete(frame);
            const elapsed = Math.min((time - started) / 650, 1);
            if (!motion.matches || elapsed >= 1) {
              value!.textContent = final![0];
              return;
            }
            const eased = 1 - (1 - elapsed) ** 3;
            value!.textContent = Math.round(goal * eased) + final![2];
            frame = requestAnimationFrame(tick);
            animations.add(frame);
          }
          frame = requestAnimationFrame(tick);
          animations.add(frame);
        }
      },
      { threshold: 0.13 },
    );

    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureExtent) : null;

    // Yield one animation frame so initial hydration finishes cleanly without blocking main thread.
    initFrame = requestAnimationFrame(() => {
      document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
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
      observer.disconnect();
      resizeObserver?.disconnect();
      cancelAnimationFrame(scrollFrame);
      animations.forEach((frame) => cancelAnimationFrame(frame));
      if (prefetchTimer) window.clearTimeout(prefetchTimer);
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", measureExtent);
    };
  }, [route, router]);
  return null;
}
