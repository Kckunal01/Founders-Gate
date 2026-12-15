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
import { FEATURED_MEMBERS } from "@/data/people";

export function PeopleSection() {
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

  // 300vh: Reveal 0..0.38 -> Stable Plateau 0.38..0.78 (~1.2vh) -> Fade out 0.78..1.0
  const stageOpacity = useTransform(smooth, [0, 0.12, 0.78, 1], [0.1, 1, 1, 0.08]);
  const headingOpacity = useTransform(smooth, [0.05, 0.18], [0, 1]);
  const headingY = useTransform(smooth, [0.05, 0.18], [18, 0]);

  const card0Opacity = useTransform(smooth, [0.12, 0.27], [0.08, 1]);
  const card0Y = useTransform(smooth, [0.12, 0.27], [28, 0]);

  const card1Opacity = useTransform(smooth, [0.22, 0.38], [0.08, 1]);
  const card1Y = useTransform(smooth, [0.22, 0.38], [28, 0]);

  const cardMotions = [
    { opacity: card0Opacity, y: card0Y },
    { opacity: card1Opacity, y: card1Y },
  ];

  return (
    <section
      id="people"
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
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Minimal section heading only */}
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : { opacity: headingOpacity, y: headingY }
              }
              className="lg:col-span-4"
            >
              <h2 className="text-3xl sm:text-4xl font-light uppercase leading-[1.18] tracking-[0.2em] text-warmwhite">
                THE
                <br />
                <span className="italic font-normal text-burnt">PEOPLE.</span>
              </h2>
              <div className="mt-5 h-[1px] w-8 bg-burnt" aria-hidden="true" />
            </motion.div>

            {/* Two asymmetric editorial portrait panels — Name & Designation only */}
            <div className="lg:col-span-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {FEATURED_MEMBERS.slice(0, 2).map((member, idx) => (
                  <motion.article
                    key={member.id}
                    style={
                      prefersReduced
                        ? undefined
                        : {
                            opacity: cardMotions[idx].opacity,
                            y: cardMotions[idx].y,
                          }
                    }
                    className="group relative overflow-hidden bg-charcoal/60 border border-white/[0.06] min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] flex flex-col justify-end p-7 lg:[clip-path:polygon(7%_0,100%_0,93%_100%,0%_100%)]"
                  >
                    {member.imageSrc ? (
                      <Image
                        src={member.imageSrc}
                        alt={`${member.name} — ${member.designation}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 35vw"
                        className="object-cover object-top grayscale contrast-[1.18] brightness-[0.86] transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      /* Atmospheric studio lighting plate when approved portrait photo is pending upload */
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center bg-space"
                        style={{
                          background:
                            idx === 0
                              ? "radial-gradient(circle at 75% 22%, rgba(232, 91, 25, 0.22) 0%, transparent 55%), radial-gradient(circle at 20% 80%, rgba(57, 127, 131, 0.14) 0%, transparent 55%), #08090B"
                              : "radial-gradient(circle at 25% 22%, rgba(57, 127, 131, 0.18) 0%, transparent 55%), radial-gradient(circle at 80% 78%, rgba(232, 91, 25, 0.20) 0%, transparent 55%), #08090B",
                        }}
                      >
                        <span className="font-serif italic text-6xl sm:text-7xl tracking-[0.14em] text-warmwhite/[0.09] select-none">
                          {member.initials}
                        </span>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space via-space/45 to-transparent"
                    />

                    {/* Name & Designation only */}
                    <div className="relative z-10 lg:px-4">
                      <h3 className="text-lg font-medium tracking-wide text-warmwhite">
                        {member.name}
                      </h3>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-burnt">
                        {member.designation}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
