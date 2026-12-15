"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { Button } from "@/components/ui/Button";

interface HeroSectionProps {
  onApplyClick: (source: "hero", triggerEl?: HTMLElement | null) => void;
}

export function HeroSection({ onApplyClick }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.6,
    restDelta: 0.001,
  });

  const artScale = useTransform(smooth, [0, 0.44, 1], [1, 1.025, 1.05]);
  const artX = useTransform(smooth, [0, 0.44, 1], ["0%", "0%", "-2%"]);
  const artOpacity = useTransform(smooth, [0, 0.55, 0.96], [1, 0.94, 0.08]);

  const copyY = useTransform(smooth, [0, 0.44, 0.9], ["0px", "0px", "-56px"]);
  const copyOpacity = useTransform(smooth, [0, 0.48, 0.9], [1, 1, 0]);
  const cueOpacity = useTransform(smooth, [0, 0.22], [1, 0]);

  const scrollToValue = () => {
    const el = document.getElementById("what-you-get");
    if (el) {
      const targetTop = prefersReduced
        ? el.offsetTop
        : el.offsetTop + window.innerHeight * 0.95;
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      className={`relative w-full bg-space ${
        prefersReduced ? "min-h-[100svh]" : "h-[185vh]"
      }`}
    >
      <div
        className={`${
          prefersReduced ? "min-h-[100svh]" : "sticky top-0 h-[100svh]"
        } w-full overflow-hidden flex flex-col justify-between pt-24 pb-10`}
      >
        {/* Original multi-exposure human-motion artwork occupying centre & right */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { scale: artScale, x: artX, opacity: artOpacity }
          }
          className="pointer-events-none absolute inset-0 z-0 will-change-transform"
        >
          <Image
            src="/images/founders-gate-hero.png"
            alt="Founders Gate multi-exposure human-motion artwork"
            fill
            priority
            sizes="100vw"
            className="object-contain object-right sm:object-cover sm:object-center lg:object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-space via-space/60 to-transparent lg:via-space/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-space/50 via-transparent to-space"
          />
        </motion.div>

        {/* Spacious, deliberate left-aligned editorial typography */}
        <motion.div
          style={prefersReduced ? undefined : { y: copyY, opacity: copyOpacity }}
          className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 py-12 will-change-transform"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <h1 className="flex flex-col gap-3 sm:gap-4 text-[1.5rem] sm:text-3xl md:text-[2.5rem] lg:text-[2.9rem] font-light uppercase leading-[1.2] tracking-[0.18em] sm:tracking-[0.2em] text-warmwhite">
              <span>THE NETWORK</span>
              <span>THAT MOVES</span>
              <span className="italic font-normal text-burnt whitespace-nowrap">
                BUILDERS FORWARD.
              </span>
            </h1>

            <div className="mt-11 sm:mt-14 space-y-2 text-[11px] sm:text-xs font-normal uppercase tracking-[0.26em] text-warmwhite/85">
              <p>PEOPLE.</p>
              <p>OPPORTUNITIES.</p>
              <p>DISTRIBUTION.</p>
              <p className="italic text-burnt pt-0.5">REAL LEVERAGE.</p>
            </div>

            <div className="mt-12 sm:mt-14 flex flex-col items-start gap-5">
              <Button
                variant="bracket"
                onClick={(e) => onApplyClick("hero", e.currentTarget)}
              >
                <span>Apply to Join</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-burnt" aria-hidden="true" />
              </Button>

              <p className="text-[10px] uppercase tracking-[0.24em] text-mutedgrey pl-1">
                Free to join &nbsp;·&nbsp; Application required
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom scroll cue */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: cueOpacity }}
          className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 flex items-center justify-between"
        >
          <span aria-hidden="true" className="hidden sm:block w-8 h-[1px] bg-white/25" />

          <button
            type="button"
            onClick={scrollToValue}
            aria-label="Scroll to What You Get"
            className="mx-auto sm:mx-0 inline-flex h-10 w-10 items-center justify-center text-mutedgrey transition-colors hover:text-burnt animate-bounce motion-reduce:animate-none"
          >
            <ChevronDown className="h-5 w-5 stroke-[1.25]" aria-hidden="true" />
          </button>

          <div className="hidden sm:flex items-center gap-4">
            <p className="text-[10px] uppercase tracking-[0.24em] text-mutedgrey">
              A place to trade. Network. Leverage.
            </p>
            <span aria-hidden="true" className="w-8 h-[1px] bg-white/25" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
