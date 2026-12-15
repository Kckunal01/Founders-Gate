"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export function GrillShowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.6,
    restDelta: 0.001,
  });

  // 290vh (~+15%): Reveal 0..0.38 -> Stable Plateau 0.38..0.78 (~1.16vh) -> Fade out 0.78..1.0
  const stageOpacity = useTransform(smooth, [0, 0.12, 0.78, 1], [0.1, 1, 1, 0.08]);
  const imgScale = useTransform(smooth, [0, 0.38, 0.78, 1], [1.06, 1.0, 1.0, 1.04]);
  const imgY = useTransform(smooth, [0, 1], ["-3%", "3%"]);

  const titleOpacity = useTransform(smooth, [0.05, 0.18], [0, 1]);
  const titleY = useTransform(smooth, [0.05, 0.18], [18, 0]);

  const quoteOpacity = useTransform(smooth, [0.16, 0.29], [0.08, 1]);
  const quoteY = useTransform(smooth, [0.16, 0.29], [16, 0]);

  const bodyOpacity = useTransform(smooth, [0.26, 0.38], [0.08, 1]);
  const bodyY = useTransform(smooth, [0.26, 0.38], [16, 0]);

  return (
    <section
      id="grill-show"
      ref={sectionRef}
      className={`relative w-full bg-space ${
        prefersReduced ? "py-24" : "h-[185vh]"
      }`}
    >
      <motion.div
        style={prefersReduced ? undefined : { opacity: stageOpacity }}
        className={`${
          prefersReduced ? "" : "sticky top-0 h-[100svh]"
        } w-full overflow-hidden flex items-center will-change-[opacity]`}
      >
        <div className="mx-auto w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-center gap-y-10">
          {/* Left editorial title & progressive copy */}
          <div className="lg:col-span-6 px-5 sm:px-10 lg:px-14 z-10">
            <div className="flex flex-col sm:flex-row sm:items-start gap-8 sm:gap-12">
              <motion.h2
                style={
                  prefersReduced
                    ? undefined
                    : { opacity: titleOpacity, y: titleY }
                }
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-light uppercase leading-[1.15] tracking-[0.2em] text-warmwhite shrink-0"
              >
                THE
                <br />
                <span className="italic font-normal text-burnt">GRILL</span>
                <br />
                SHOW.
              </motion.h2>

              <div className="sm:border-l sm:border-white/15 sm:pl-10 space-y-5 max-w-md">
                <motion.p
                  style={
                    prefersReduced
                      ? undefined
                      : { opacity: quoteOpacity, y: quoteY }
                  }
                  className="font-serif italic text-xl sm:text-2xl leading-snug text-warmwhite"
                >
                  &ldquo;Real founders. Uncomfortable questions. Conversations
                  that go beyond the success story.&rdquo;
                </motion.p>

                <motion.p
                  style={
                    prefersReduced
                      ? undefined
                      : { opacity: bodyOpacity, y: bodyY }
                  }
                  className="text-xs sm:text-sm leading-relaxed text-mutedgrey"
                >
                  A space for honest conversations with the people building
                  businesses — the decisions, failures, experiments and lessons
                  that rarely make it to the highlight reel.
                </motion.p>
              </div>
            </div>
          </div>

          {/* Right studio visual graded to match the hero world */}
          <div className="relative lg:col-span-6 h-[280px] sm:h-[380px] lg:h-[520px] overflow-hidden">
            <motion.div
              style={prefersReduced ? undefined : { y: imgY, scale: imgScale }}
              className="absolute inset-[-6%] will-change-transform"
            >
              <Image
                src="/images/grill-show.png"
                alt="The Grill Show studio chair and microphone in warm burnt orange and muted teal lighting"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space via-space/35 to-space/65"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-space via-transparent to-space"
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
