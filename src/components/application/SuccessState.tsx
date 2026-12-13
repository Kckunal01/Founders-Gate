"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { FoundersGateWordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";

interface SuccessStateProps {
  onBackToSite: () => void;
}

export function SuccessState({ onBackToSite }: SuccessStateProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="relative min-h-full w-full flex flex-col items-center justify-between px-6 py-10 sm:py-14 text-center overflow-hidden">
      {/* Subtle abstract orange/teal artwork backdrop matching Application.webp */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-65">
        <Image
          src="/images/founders-gate-hero.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center scale-110 opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,6,7,0.45)_0%,#050607_78%)]"
        />
      </div>

      <div className="relative z-10 pt-2">
        <FoundersGateWordmark size="sm" />
      </div>

      <div className="relative z-10 my-auto max-w-lg py-16">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl sm:text-5xl font-light uppercase leading-[1.2] tracking-[0.2em] text-warmwhite focus:outline-none"
        >
          READY TO
          <br />
          <span className="italic font-normal text-burnt">LEVEL UP?</span>
        </h2>

        <div className="mx-auto my-6 h-[1px] w-8 bg-white/30" aria-hidden="true" />

        <p className="font-serif text-2xl sm:text-3xl text-warmwhite mb-4">
          Your application is in.
        </p>

        <p className="mx-auto max-w-md text-sm leading-relaxed text-mutedgrey mb-10">
          We&apos;ve received your details and our team will review your
          application. We&apos;ll get back to you soon.
        </p>

        <Button variant="outline" onClick={onBackToSite} className="px-7 py-3.5">
          <span>Back to Founders Gate</span>
          <ArrowRight className="h-3.5 w-3.5 text-burnt" aria-hidden="true" />
        </Button>
      </div>

      <div className="relative z-10 h-4" aria-hidden="true" />
    </div>
  );
}
