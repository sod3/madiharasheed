"use client";

import { useEffect } from "react";

export function PresentationEffects({ route }: { route: string }) {
  useEffect(() => {
    const pageHeader = document.querySelector<HTMLElement>("[data-site-header]");
    const progress = pageHeader?.querySelector<HTMLElement>(".site-progress");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const wide = window.matchMedia("(min-width: 62rem)");
    const art = document.querySelector<HTMLElement>("[data-hero-art]");
    const animations = new Set<number>();
    let scrollFrame = 0;

    function updateScroll() {
      scrollFrame = 0;
      const extent = document.documentElement.scrollHeight - window.innerHeight;
      const percent = extent > 0 ? Math.max(0, Math.min(1, window.scrollY / extent)) : 0;
      progress?.style.setProperty("--page-progress", String(percent));
      pageHeader?.toggleAttribute("data-scrolled", window.scrollY > 12);
      if (art && motion.matches && wide.matches && window.scrollY <= window.innerHeight) {
        art.style.setProperty("--cover-shift", Math.min(window.scrollY * 0.065, 19) + "px");
      }
    }

    function scheduleScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }

    const observer = new IntersectionObserver((entries) => {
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
    }, { threshold: 0.13 });
    document.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", scheduleScroll, { passive: true });
    scheduleScroll();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(scrollFrame);
      animations.forEach((frame) => cancelAnimationFrame(frame));
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", scheduleScroll);
    };
  }, [route]);
  return null;
}
