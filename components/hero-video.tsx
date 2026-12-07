"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const mobileQuery = "(max-width: 48rem)";
const tabletQuery = "(max-width: 64rem)";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

type HeroVideoProps = {
  src: string;
  tabletSrc?: string;
  mobileSrc?: string;
  webmSrc?: string;
  tabletWebmSrc?: string;
  mobileWebmSrc?: string;
  poster?: string;
  posterSrcSet?: string;
};

type NetworkInfo = { saveData?: boolean };

function selectSource(video: HTMLVideoElement, props: HeroVideoProps): string {
  const supportsWebm = Boolean(
    video.canPlayType('video/webm; codecs="vp9"') || video.canPlayType("video/webm"),
  );
  if (window.matchMedia(mobileQuery).matches) {
    if (supportsWebm && props.mobileWebmSrc) return props.mobileWebmSrc;
    if (props.mobileSrc) return props.mobileSrc;
  }
  if (window.matchMedia(tabletQuery).matches) {
    if (supportsWebm && props.tabletWebmSrc) return props.tabletWebmSrc;
    if (props.tabletSrc) return props.tabletSrc;
  }
  if (supportsWebm && props.webmSrc) return props.webmSrc;
  return props.src;
}

export function HeroVideo(props: HeroVideoProps) {
  const { src, tabletSrc, mobileSrc, webmSrc, tabletWebmSrc, mobileWebmSrc, poster, posterSrcSet } = props;
  const ref = useRef<HTMLVideoElement>(null);
  const loadedSource = useRef<string>("");
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    let cancelled = false;
    let idleHandle = 0;
    let timerHandle = 0;

    const attachAndPlay = async () => {
      if (cancelled) return;
      if (!loadedSource.current) {
        const chosen = selectSource(video, {
          src,
          tabletSrc,
          mobileSrc,
          webmSrc,
          tabletWebmSrc,
          mobileWebmSrc,
        });
        loadedSource.current = chosen;
        video.preload = "auto";
        video.src = chosen;
      }
      try {
        await video.play();
      } catch {
        // Ignore autoplay rejections when browser policy requires interaction.
      }
    };

    const motion = window.matchMedia(reducedMotionQuery);
    const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection;
    const shouldAutoPlay = () => !motion.matches && !connection?.saveData && !userPaused.current;

    const scheduleAttach = () => {
      if (cancelled || !shouldAutoPlay()) return;
      const run = () => {
        if (!cancelled && shouldAutoPlay()) void attachAndPlay();
      };
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      // Wait for first paint and critical resource requests before streaming video bytes.
      const onLoad = () => {
        if (timerHandle) {
          window.clearTimeout(timerHandle);
          timerHandle = 0;
        }
        window.removeEventListener("load", onLoad);
        if (win.requestIdleCallback) idleHandle = win.requestIdleCallback(run, { timeout: 250 });
        else timerHandle = window.setTimeout(run, 60);
      };
      if (document.readyState === "complete") {
        onLoad();
      } else {
        window.addEventListener("load", onLoad, { once: true });
        timerHandle = window.setTimeout(onLoad, 2200);
      }
    };

    const syncMotion = () => {
      if (motion.matches) {
        video.pause();
      } else if (!userPaused.current) {
        scheduleAttach();
      }
    };

    scheduleAttach();
    motion.addEventListener("change", syncMotion);

    return () => {
      cancelled = true;
      motion.removeEventListener("change", syncMotion);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle && win.cancelIdleCallback) win.cancelIdleCallback(idleHandle);
      if (timerHandle) window.clearTimeout(timerHandle);
    };
  }, [src, tabletSrc, mobileSrc, webmSrc, tabletWebmSrc, mobileWebmSrc]);

  function togglePlayback() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      if (!loadedSource.current) {
        const chosen = selectSource(video, props);
        loadedSource.current = chosen;
        video.preload = "auto";
        video.src = chosen;
      }
      void video.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      video.pause();
    }
  }

  return (
    <figure className="home-cover-media">
      {poster && (
        // Native <img> poster paints immediately on SSR without waiting for video decoding or JS hydration.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="hero-poster"
          src={poster}
          srcSet={posterSrcSet}
          sizes={posterSrcSet ? "100vw" : undefined}
          alt=""
          width={960}
          height={540}
          loading="eager"
          fetchPriority="high"
          decoding="sync"
        />
      )}
      <video
        ref={ref}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        data-ready={ready ? "true" : undefined}
        aria-hidden="true"
        onCanPlay={() => setReady(true)}
        onPlaying={() => {
          setReady(true);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="icon hero-video-control"
        aria-label={playing ? "Pause hero video" : "Play hero video"}
        onClick={togglePlayback}
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </figure>
  );
}
