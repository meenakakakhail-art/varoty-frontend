import { useRef } from "react";
import { motion } from "motion/react";
import varotyVideo from "@/assets/varoty second video.mp4";

export function FragranceStory() {
  const ref = useRef<HTMLElement>(null);

  return (
    <section ref={ref} className="scheme-8 grain relative overflow-hidden py-6 md:py-10">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-video max-h-[72vh] w-full overflow-hidden border border-white/15"
        >
          <video
            src={varotyVideo}
            autoPlay
            loop
            muted
            playsInline
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            {...{
              "edge-disable-hover-menu": "true",
              "data-edge-hover-menu": "false",
            }}
            className="pointer-events-none h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}

