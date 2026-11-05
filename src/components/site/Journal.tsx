import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Reveal } from "./Reveal";
import atmosphere from "@/assets/atmosphere-dark.jpg";
import atelier from "@/assets/atelier.jpg";

export const journalEntries = [
  { title: "The Art of Oud", meta: "Materials · 6 min", image: atmosphere },
  { title: "How to Choose Your Signature Scent", meta: "Guide · 4 min", image: atelier },
  { title: "Understanding Fragrance Notes", meta: "Education · 5 min", image: atmosphere },
  { title: "The History of Perfume", meta: "Archive · 8 min", image: atelier },
  { title: "Behind the Bottle", meta: "Atelier · 3 min", image: atmosphere },
];

export function Journal({ limit = 3 }: { limit?: number }) {
  return (
    <section className="bg-white py-28 md:py-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="flex items-end justify-between border-b border-hairline pb-8">
          <Reveal>
            <h2 className="display text-[10vw] leading-[0.9] sm:text-[6vw] lg:text-[4vw]">
              THE JOURNAL
            </h2>
          </Reveal>
          <Reveal index={1}>
            <a href="/journal" className="nav-link label text-champagne">
              All Entries
            </a>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {journalEntries.slice(0, limit).map((entry, i) => (
            <motion.article
              key={entry.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-mist">
                <img
                  src={entry.image}
                  alt={entry.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-700 group-hover:bg-[#926F3491]" />
                <span className="absolute bottom-5 left-5 label text-white opacity-0 transition-opacity duration-700 group-hover:opacity-100">
                  Read
                </span>
              </div>
              <p className="mt-6 label text-champagne">{entry.meta}</p>
              <h3 className="display mt-3 text-2xl leading-tight">{entry.title}</h3>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
