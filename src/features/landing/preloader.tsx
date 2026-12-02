"use client";

import { useRef } from "react";
import { openIntroGate } from "./intro-gate";
import { gsap, MOTION_OK, MOTION_REDUCED, useGSAP } from "./motion";

const SEEN_KEY = "trustops:intro-seen";
const WORDS = ["Trace", "Evidence", "Decision"] as const;

/** Seconds. WORD_HOLD is how long a word stays fully legible before it leaves. */
const WORD_START = 0.2;
const WORD_IN = 0.5;
const WORD_HOLD = 0.6;
const WORD_OUT = 0.3;

const hasSeenIntro = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
};

const markIntroSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Private mode: the intro simply replays on the next visit.
  }
};

/**
 * One-per-session intro: three words, a counter, then a curtain lift. Server-rendered
 * covering the page so there is no flash; a CSS failsafe removes it if JS never runs.
 */
export const Preloader = () => {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_REDUCED, () => {
        gsap.set(el, { display: "none" });
        openIntroGate();
      });

      mm.add(MOTION_OK, () => {
        if (hasSeenIntro()) {
          gsap.set(el, { display: "none" });
          openIntroGate();
          return;
        }
        const q = gsap.utils.selector(el);
        const words = q("[data-word]");
        const counter = q("[data-count]")[0];
        const page = document.documentElement;
        const progress = { value: 0 };
        page.style.overflow = "hidden";

        gsap.set(words, { autoAlpha: 0, yPercent: 60, filter: "blur(10px)" });
        const tl = gsap.timeline({
          onComplete: () => {
            page.style.overflow = "";
            gsap.set(el, { display: "none" });
            markIntroSeen();
          },
        });

        // Words play strictly one after another: each fully leaves before the next enters.
        const lastIndex = words.length - 1;
        const wordSlot = WORD_IN + WORD_HOLD + WORD_OUT;
        const wordsEnd = WORD_START + lastIndex * wordSlot + WORD_IN + WORD_HOLD;

        tl.to(progress, {
          value: 100,
          duration: wordsEnd,
          ease: "power2.inOut",
          onUpdate: () => {
            if (counter) counter.textContent = String(Math.round(progress.value)).padStart(3, "0");
          },
        });
        words.forEach((word, index) => {
          const at = WORD_START + index * wordSlot;
          tl.to(word, { autoAlpha: 1, yPercent: 0, filter: "blur(0px)", duration: WORD_IN, ease: "expo.out" }, at);
          if (index < lastIndex) {
            tl.to(
              word,
              { autoAlpha: 0, yPercent: -40, filter: "blur(8px)", duration: WORD_OUT, ease: "power2.in" },
              at + WORD_IN + WORD_HOLD
            );
          }
        });
        tl.to(q("[data-chrome]"), { autoAlpha: 0, duration: 0.3 }, wordsEnd)
          .call(openIntroGate, [], wordsEnd + 0.2)
          .to(el, { yPercent: -100, duration: 1, ease: "expo.inOut" }, wordsEnd + 0.15);

        return () => {
          page.style.overflow = "";
          tl.kill();
        };
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} aria-hidden className="preloader fixed inset-0 z-[100] flex items-center justify-center bg-canvas">
      <div
        data-chrome
        className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-6 font-mono text-[11px] uppercase tracking-[0.2em] text-faint sm:px-8"
      >
        <span>TrustOps</span>
        <span>Signal check</span>
      </div>
      <div className="relative h-[1.2em] w-full text-center text-[clamp(3rem,10vw,8rem)] font-medium leading-none tracking-[-0.045em]">
        {WORDS.map((word, index) => (
          <span
            key={word}
            data-word
            className={
              index === WORDS.length - 1
                ? "absolute inset-0 font-serif font-normal italic tracking-[-0.02em]"
                : "absolute inset-0"
            }
          >
            {word}
          </span>
        ))}
      </div>
      <div data-chrome className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 py-6 sm:px-8">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-faint">Reconstructing execution</span>
        <span data-count className="font-mono text-5xl tabular-nums text-ink sm:text-7xl">
          000
        </span>
      </div>
    </div>
  );
};
