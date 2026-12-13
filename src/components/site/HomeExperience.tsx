"use client";

import React, { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics/track";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SectionIndex } from "@/components/site/SectionIndex";
import { HeroSection } from "@/components/site/HeroSection";
import { ValueSection } from "@/components/site/ValueSection";
import { GrillShowSection } from "@/components/site/GrillShowSection";
import { PeopleSection } from "@/components/site/PeopleSection";
import { FinalInvitation } from "@/components/site/FinalInvitation";
import { PrivacyNoticeModal } from "@/components/site/PrivacyNoticeModal";
import { ApplicationDialog } from "@/components/application/ApplicationDialog";

export function HomeExperience() {
  const [appOpen, setAppOpen] = useState(false);
  const [appSource, setAppSource] = useState<"header" | "hero" | "final">("hero");
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    trackEvent("page_view", {
      referrer: typeof document !== "undefined" ? document.referrer : "",
    });
  }, []);

  const handleOpenApplication = (
    source: "header" | "hero" | "final",
    triggerEl?: HTMLElement | null
  ) => {
    lastTriggerRef.current = triggerEl ?? null;
    setAppSource(source);
    trackEvent("apply_cta_click", { cta_location: source });
    setAppOpen(true);
  };

  const handleCloseApplication = () => {
    setAppOpen(false);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  return (
    <div className="relative min-h-screen bg-space text-warmwhite">
      {/* Subtle 35mm film grain across the entire uninterrupted canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 film-grain opacity-[0.05] mix-blend-screen"
      />

      <SiteHeader onApplyClick={handleOpenApplication} />

      <SectionIndex />

      <main
        className={`transition-all duration-300 ${
          appOpen ? "brightness-50 scale-[0.992]" : "brightness-100 scale-100"
        }`}
      >
        <HeroSection onApplyClick={handleOpenApplication} />
        <ValueSection />
        <GrillShowSection />
        <PeopleSection />
        <FinalInvitation
          onApplyClick={handleOpenApplication}
          onOpenPrivacy={() => setPrivacyOpen(true)}
        />
      </main>

      <ApplicationDialog
        open={appOpen}
        sourceSection={appSource}
        onClose={handleCloseApplication}
      />

      <PrivacyNoticeModal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
