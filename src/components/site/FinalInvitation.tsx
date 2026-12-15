"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Button } from "@/components/ui/Button";

interface FinalInvitationProps {
  onApplyClick: (source: "final", triggerEl?: HTMLElement | null) => void;
  onOpenPrivacy: () => void;
}

export function FinalInvitation({
  onApplyClick,
  onOpenPrivacy,
}: FinalInvitationProps) {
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

  // 255vh (~+15%): Reveal 0..0.38 -> Extended stable plateau 0.38..1.0
  const stageOpacity = useTransform(smooth, [0, 0.16], [0.1, 1]);
  const stairsY = useTransform(smooth, [0, 0.42], ["4%", "0%"]);
  const stairsScale = useTransform(smooth, [0, 0.42], [1.05, 1.0]);
  const copyOpacity = useTransform(smooth, [0.08, 0.34], [0, 1]);
  const copyY = useTransform(smooth, [0.08, 0.34], [22, 0]);

  return (
    <section
      id="join"
      ref={sectionRef}
      className={`relative w-full bg-space ${
        prefersReduced ? "min-h-[90svh]" : "h-[165vh]"
      }`}
    >
      <motion.div
        style={prefersReduced ? undefined : { opacity: stageOpacity }}
        className={`${
          prefersReduced ? "min-h-[90svh]" : "sticky top-0 h-[100svh]"
        } w-full overflow-hidden flex flex-col justify-between pt-24 pb-10 will-change-[opacity]`}
      >
        {/* Background architectural staircase ascending into burnt-orange & muted-teal light */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: stairsY, scale: stairsScale }
          }
          className="pointer-events-none absolute inset-[-5%] z-0 will-change-transform"
        >
          <Image
            src="/images/final-stairs.png"
            alt="Concrete architectural staircase ascending into warm orange light"
            fill
            sizes="100vw"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-space via-space/75 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-space via-transparent to-space/90"
          />
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { opacity: copyOpacity, y: copyY }}
          className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14"
        >
          <div className="max-w-xl">
            <h2 className="text-3xl sm:text-5xl font-light uppercase leading-[1.15] tracking-[0.18em] text-warmwhite">
              READY
              <br />
              TO BUILD
              <br />
              <span className="italic font-normal text-burnt">TOGETHER?</span>
            </h2>

            <p className="mt-6 text-sm sm:text-base leading-relaxed text-warmwhite/85 max-w-md">
              Apply to join Founders Gate — a network for people building real
              businesses.
            </p>

            <div className="mt-9 flex flex-col items-start gap-3.5">
              <Button
                variant="bracket"
                onClick={(e) => onApplyClick("final", e.currentTarget)}
              >
                <span>Apply to Join</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-burnt" aria-hidden="true" />
              </Button>

              <p className="text-[10px] uppercase tracking-[0.22em] text-mutedgrey pl-1">
                Free to join &nbsp;·&nbsp; Application required
              </p>
            </div>
          </div>
        </motion.div>

        <footer className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[10px] uppercase tracking-[0.22em] text-mutedgrey/80">
            A PLACE TO TRADE. NETWORK. LEVERAGE.
          </p>

          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-[10px] uppercase tracking-[0.2em] text-mutedgrey/75 transition-colors hover:text-warmwhite"
          >
            Privacy Notice
          </button>
        </footer>
      </motion.div>
    </section>
  );
}
