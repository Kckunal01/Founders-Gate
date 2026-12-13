"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const SECTIONS = [
  { id: "hero", num: "01", label: "Hero" },
  { id: "what-you-get", num: "02", label: "What You Get" },
  { id: "grill-show", num: "03", label: "The Grill Show" },
  { id: "people", num: "04", label: "The People" },
  { id: "join", num: "05", label: "Final Invitation" },
];

export function SectionIndex() {
  const [activeId, setActiveId] = useState("hero");
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    let rafId: number | null = null;

    const computeActiveSection = () => {
      const mid = window.innerHeight * 0.45;
      let matched = SECTIONS[0].id;

      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Purely positional bidirectional check: works identically scrolling down or up
        if (rect.top <= mid && rect.bottom >= mid) {
          matched = sec.id;
          break;
        }
        if (rect.top <= mid) {
          matched = sec.id;
        }
      }

      setActiveId((prev) => (prev === matched ? prev : matched));
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        computeActiveSection();
      });
    };

    computeActiveSection();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    // Land cleanly inside the section's stabilised visual plateau
    const plateauOffset = reduced ? 0 : window.innerHeight * 0.95;
    window.scrollTo({ top: docTop + plateauOffset, behavior: "smooth" });
  };

  return (
    <>
      {/* Mobile / tablet compact top progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent lg:hidden pointer-events-none"
      >
        <motion.div
          className="h-full bg-gradient-to-r from-burnt via-warmwhite/80 to-teal origin-left"
          style={{ scaleX: smoothProgress }}
        />
      </div>

      {/* Desktop fixed bidirectional 01–05 section index */}
      <aside
        aria-label="Section index"
        className="fixed right-6 xl:right-10 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-end"
      >
        <div className="relative flex flex-col items-end gap-4 pr-3.5 border-r border-white/15">
          {/* Continuous orange scroll-progress line along the rail */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -right-[1px] top-0 bottom-0 w-[1.5px] bg-burnt/65 origin-top"
            style={{ scaleY: smoothProgress }}
          />

          {SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpTo(sec.id)}
                aria-label={`Jump to ${sec.label}`}
                aria-current={isActive ? "location" : undefined}
                className="group relative flex items-center gap-2 py-1 text-right focus-visible:outline-burnt"
              >
                <span
                  className={`text-[10px] tracking-[0.2em] transition-colors duration-300 ${
                    isActive
                      ? "text-warmwhite font-medium"
                      : "text-mutedgrey/55 group-hover:text-warmwhite"
                  }`}
                >
                  {sec.num}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="fg-section-marker"
                    className="absolute -right-[15px] top-1/2 -translate-y-1/2 h-5 w-[2.5px] bg-burnt"
                    transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
