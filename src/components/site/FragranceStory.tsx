import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import varotyVideo from "@/assets/varoty second video.mp4";

export function FragranceStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    // Imperatively enforce mute & inline flags (fixes React hydration quirk on iOS/Android)
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");

    const promise = video.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          setNeedsTapToPlay(false);
        })
        .catch(() => {
          // Mobile Low Power Mode / strict autoplay policy blocked playback
          if (video.paused) {
            setNeedsTapToPlay(true);
          }
        });
    }
  }, []);

  // Track viewport visibility so we trigger playback as soon as the user approaches the video
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
        }
      },
      { rootMargin: "350px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Enforce muted/inline DOM flags immediately on mount and attempt autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");

    const onReady = () => {
      if (inView && video.paused) {
        attemptPlay();
      }
    };
    const onPlay = () => setNeedsTapToPlay(false);
    const onVisibility = () => {
      if (document.visibilityState === "visible" && inView && video.paused) {
        attemptPlay();
      }
    };

    video.addEventListener("loadedmetadata", onReady);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("canplay", onReady);
    video.addEventListener("play", onPlay);
    document.addEventListener("visibilitychange", onVisibility);

    if (inView) {
      if (video.readyState === 0 && video.networkState === HTMLMediaElement.NETWORK_EMPTY) {
        video.load();
      }
      attemptPlay();
    }

    return () => {
      video.removeEventListener("loadedmetadata", onReady);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("play", onPlay);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [inView, attemptPlay]);

  // Retry playback once on first user touch/click if browser blocked silent autoplay
  useEffect(() => {
    if (!needsTapToPlay) return;
    const onGesture = () => {
      attemptPlay();
    };
    window.addEventListener("touchstart", onGesture, { passive: true, once: true });
    window.addEventListener("pointerdown", onGesture, { passive: true, once: true });
    return () => {
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("pointerdown", onGesture);
    };
  }, [needsTapToPlay, attemptPlay]);

  return (
    <section ref={sectionRef} className="scheme-8 grain relative overflow-hidden py-6 md:py-10">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-5 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => {
            if (videoRef.current?.paused) attemptPlay();
          }}
          className="relative aspect-video max-h-[72vh] w-full overflow-hidden border border-white/15 bg-black"
        >
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload={inView ? "auto" : "metadata"}
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            {...{
              "webkit-playsinline": "true",
              "x5-playsinline": "true",
              "edge-disable-hover-menu": "true",
              "data-edge-hover-menu": "false",
            }}
            className="block h-full w-full object-cover"
          >
            <source src={varotyVideo} type="video/mp4" />
          </video>

          {needsTapToPlay && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                attemptPlay();
              }}
              aria-label="Play brand video"
              className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 backdrop-blur-[2px] transition-opacity hover:bg-black/20 touch-manipulation"
            >
              <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-champagne/70 bg-black/70 text-champagne shadow-[0_0_24px_rgba(193,149,82,0.45)]">
                <Play className="h-6 w-6 fill-champagne translate-x-0.5" />
              </span>
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
}
