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

const PILLARS = [
  {
    key: "access",
    title: "ACCESS",
    description:
      "The right people. Meaningful introductions. Relationships that move things forward.",
  },
  {
    key: "opportunities",
    title: "OPPORTUNITIES",
    description: "Funding, partnerships, customers, talent and resources.",
  },
  {
    key: "distribution",
    title: "DISTRIBUTION",
    description: "Founder features, content collaborations and visibility.",
  },
];

export function ValueSection() {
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

  // 300vh (~+15%): Reveal 0..0.40 -> Stable Plateau 0.40..0.78 (~1.14vh) -> Fade out 0.78..1.0
  const stageOpacity = useTransform(smooth, [0, 0.12, 0.78, 1], [0.1, 1, 1, 0.08]);
  const imgScale = useTransform(smooth, [0, 0.4, 0.78, 1], [1.06, 1.0, 1.0, 1.04]);
  const imgY = useTransform(smooth, [0, 1], ["-3%", "3%"]);

  const headerOpacity = useTransform(smooth, [0.04, 0.16], [0, 1]);
  const headerY = useTransform(smooth, [0.04, 0.16], [18, 0]);

  const p0Opacity = useTransform(smooth, [0.1, 0.22], [0.08, 1]);
  const p0Y = useTransform(smooth, [0.1, 0.22], [20, 0]);

  const p1Opacity = useTransform(smooth, [0.19, 0.31], [0.08, 1]);
  const p1Y = useTransform(smooth, [0.19, 0.31], [20, 0]);

  const p2Opacity = useTransform(smooth, [0.28, 0.4], [0.08, 1]);
  const p2Y = useTransform(smooth, [0.28, 0.4], [20, 0]);

  const pillarMotions = [
    { opacity: p0Opacity, y: p0Y },
    { opacity: p1Opacity, y: p1Y },
    { opacity: p2Opacity, y: p2Y },
  ];

  return (
    <section
      id="what-you-get"
      ref={sectionRef}
      className={`relative w-full bg-space ${
        prefersReduced ? "py-24" : "h-[195vh]"
      }`}
    >
      <motion.div
        style={prefersReduced ? undefined : { opacity: stageOpacity }}
        className={`${
          prefersReduced ? "" : "sticky top-0 h-[100svh]"
        } w-full overflow-hidden flex items-center will-change-[opacity]`}
      >
        <div className="mx-auto w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-center gap-y-10">
          {/* Left architectural corridor image */}
          <div className="relative lg:col-span-5 h-[260px] sm:h-[360px] lg:h-[580px] overflow-hidden">
            <motion.div
              style={prefersReduced ? undefined : { y: imgY, scale: imgScale }}
              className="absolute inset-[-6%] will-change-transform"
            >
              <Image
                src="/images/value-corridor.png"
                alt="Architectural corridor with lone silhouette facing warm orange light"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-space via-transparent to-space"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-space/40 via-transparent to-space"
            />
          </div>

          {/* Right clean typographic three-pillar architecture */}
          <div className="lg:col-span-7 px-5 sm:px-10 lg:px-14">
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { opacity: headerOpacity, y: headerY }
              }
              className="mb-10 sm:mb-14"
            >
              <h2 className="text-2xl sm:text-3xl font-light uppercase tracking-[0.24em] text-warmwhite">
                WHAT YOU{" "}
                <span className="italic font-normal text-burnt">GET.</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0">
              {PILLARS.map((pillar, idx) => (
                <motion.div
                  key={pillar.key}
                  style={
                    prefersReduced
                      ? undefined
                      : {
                          opacity: pillarMotions[idx].opacity,
                          y: pillarMotions[idx].y,
                        }
                  }
                  className={`flex flex-col ${
                    idx > 0 ? "md:border-l md:border-white/10 md:pl-8" : ""
                  } ${idx < PILLARS.length - 1 ? "md:pr-8" : ""}`}
                >
                  <h3 className="text-lg sm:text-xl font-light uppercase tracking-[0.2em] text-burnt italic mb-4">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-warmwhite/85">
                    {pillar.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
