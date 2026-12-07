"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const mobileWidth = "48rem";
const mobileViewport = "(max-width: " + mobileWidth + ")";
const allowMotion = "(prefers-reduced-motion: no-preference)";

export function HeroVideo({ src, mobileSrc, poster }: { src: string; mobileSrc?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const playback = useRef<{ play: () => Promise<void>; pause: () => void }>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const source = mobileSrc && window.matchMedia(mobileViewport).matches ? mobileSrc : src;
    const controller = new AbortController();
    let download: Promise<void> | undefined;
    let objectUrl: string | undefined;
    let shouldPlay = false;

    // The built-in clip stays on its poster until the selected file can loop locally.
    const buffer = async () => {
      const response = await fetch(source, { signal: controller.signal, cache: "force-cache" });
      if (!response.ok) throw new Error("The hero video could not be loaded.");
      const clip = await response.blob();
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(clip);
      video.src = objectUrl;
    };

    const play = async () => {
      shouldPlay = true;
      try {
        if (mobileSrc && !objectUrl) {
          download ??= buffer();
          await download;
        }
        if (shouldPlay && !controller.signal.aborted) await video.play();
      } catch {
        if (!objectUrl) download = undefined;
      }
    };

    const pause = () => {
      shouldPlay = false;
      video.pause();
    };

    playback.current = { play, pause };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (motion.matches) pause();
      else void play();
    };

    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      controller.abort();
      motion.removeEventListener("change", syncMotion);
      playback.current = null;
      if (objectUrl) {
        if (video.getAttribute("src") === objectUrl) {
          video.removeAttribute("src");
          video.load();
        }
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src, mobileSrc]);

  function togglePlayback() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) void playback.current?.play();
    else playback.current?.pause();
  }

  return (
    <>
      {mobileSrc && (
        <>
          {poster && <link rel="preload" as="image" href={poster} fetchPriority="high" />}
          <link rel="preload" as="fetch" href={mobileSrc} media={allowMotion + " and " + mobileViewport} crossOrigin="anonymous" fetchPriority="low" />
          <link rel="preload" as="fetch" href={src} media={allowMotion + " and (width > " + mobileWidth + ")"} crossOrigin="anonymous" fetchPriority="low" />
        </>
      )}
      <figure className="home-cover-media">
        <video
          ref={ref}
          src={mobileSrc ? undefined : src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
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
    </>
  );
}
