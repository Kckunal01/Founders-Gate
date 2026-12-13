"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { FoundersGateWordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";

interface SiteHeaderProps {
  onApplyClick: (source: "header", triggerEl?: HTMLElement | null) => void;
}

export function SiteHeader({ onApplyClick }: SiteHeaderProps) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      setScrolled(currentY > 36);

      // Always show near the very top
      if (currentY <= 80) {
        setHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      // Small threshold (12px) prevents flicker from micro scroll jitter
      if (delta > 12) {
        setHidden(true);
        lastScrollYRef.current = currentY;
      } else if (delta < -12) {
        setHidden(false);
        lastScrollYRef.current = currentY;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out will-change-transform ${
        hidden ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
      } ${
        scrolled
          ? "bg-space/80 backdrop-blur-md"
          : "bg-gradient-to-b from-space/85 via-space/35 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 md:h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
        <a
          href="#hero"
          onClick={scrollToTop}
          aria-label="Founders Gate Home"
          className="focus-visible:outline-burnt"
        >
          <FoundersGateWordmark size="sm" />
        </a>

        <Button
          variant="outline"
          onClick={(e) => onApplyClick("header", e.currentTarget)}
        >
          <span>Apply to Join</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-burnt" aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
