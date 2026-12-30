import { useCallback, useEffect, useRef } from "react";
import varotyVideo from "@/assets/varoty second video.mp4";

export function FragranceStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    // Enforce muted & inline DOM properties synchronously so iOS Safari, Android Chrome,
    // and Windows Edge/Chrome allow fully automatic silent playback without user clicks.
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("autoplay", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x5-playsinline", "true");

    if (!video.paused) return;

    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        // Silently retried on media events, visibility change, or passive gesture
      });
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video) return;

    // Attempt autoplay immediately on mount
    attemptPlay();

    const onReady = () => attemptPlay();
    const onPause = () => {
      if (document.visibilityState === "visible" && !video.ended) {
        attemptPlay();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        attemptPlay();
      }
    };

    video.addEventListener("loadedmetadata", onReady);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("canplay", onReady);
    video.addEventListener("canplaythrough", onReady);
    video.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", onVisibility);

    // Retry when entering viewport
    let observer: IntersectionObserver | null = null;
    if (section && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            attemptPlay();
          }
        },
        { rootMargin: "400px" },
      );
      observer.observe(section);
    }

    // Silent passive fallback for browsers requiring a prior page interaction (e.g. strict mobile policy)
    const onAnyGesture = () => {
      if (video.paused) {
        attemptPlay();
      } else {
        cleanupGestures();
      }
    };
    const cleanupGestures = () => {
      window.removeEventListener("scroll", onAnyGesture);
      window.removeEventListener("touchstart", onAnyGesture);
      window.removeEventListener("pointerdown", onAnyGesture);
      window.removeEventListener("click", onAnyGesture);
      window.removeEventListener("keydown", onAnyGesture);
    };

    window.addEventListener("scroll", onAnyGesture, { passive: true });
    window.addEventListener("touchstart", onAnyGesture, { passive: true });
    window.addEventListener("pointerdown", onAnyGesture, { passive: true });
    window.addEventListener("click", onAnyGesture, { passive: true });
    window.addEventListener("keydown", onAnyGesture, { passive: true });

    const onPlaying = () => cleanupGestures();
    video.addEventListener("playing", onPlaying);

    // Keep retrying lightly during initial load while video is paused (stops once playing)
    let ticks = 0;
    const retryTimer = window.setInterval(() => {
      ticks += 1;
      if (!video.paused || ticks >= 12) {
        window.clearInterval(retryTimer);
        return;
      }
      if (document.visibilityState === "visible") {
        attemptPlay();
      }
    }, 500);

    return () => {
      window.clearInterval(retryTimer);
      observer?.disconnect();
      cleanupGestures();
      video.removeEventListener("loadedmetadata", onReady);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("canplaythrough", onReady);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("playing", onPlaying);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [attemptPlay]);

  return (
    <section ref={sectionRef} className="scheme-8 grain relative overflow-hidden py-6 md:py-10">
      <div className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
        <div className="relative aspect-video max-h-[72vh] w-full overflow-hidden border border-white/15 bg-black">
          <video
            ref={videoRef}
            src={varotyVideo}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            {...{
              "webkit-playsinline": "true",
              "x5-playsinline": "true",
              "x5-video-player-type": "h5",
              "edge-disable-hover-menu": "true",
              "data-edge-hover-menu": "false",
            }}
            className="pointer-events-none block h-full w-full object-cover"
            style={{ transform: "translateZ(0)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          />
        </div>
      </div>
    </section>
  );
}
