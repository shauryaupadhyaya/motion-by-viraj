/* components/ui/ProcessTimeline.tsx: the process on the home page.
   On wide screens the section pins to the screen. As you scroll, the track
   moves sideways, the line grows, and each step fades up in turn.
   On narrow screens it stacks into a simple list. */

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { motion } from "../../lib/motion";
import { asset } from "../../lib/site";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Step = { id: string; number: string; title: string; content: string };

const STEPS: Step[] = [
  { id: "dm", number: "01", title: "Send the DM", content: "Tell me the sport, the date and the venue in one message." },
  { id: "reply", number: "02", title: "Get a reply", content: "I answer in the same thread with the time, the rate and what I need." },
  { id: "shoot", number: "03", title: "Get your shoot done", content: "I cover the match from warm up to the final whistle and shoot the key moments." },
  { id: "edit", number: "04", title: "I edit the set", content: "I pick the best frames, fix the colour and keep one look across the set." },
  { id: "receive", number: "05", title: "Receive the photos", content: "You get a private link with the full set in 3 to 5 days." },
  { id: "posts", number: "06", title: "Premade posts", content: "Every set comes with feed and story crops, sized for Instagram." },
];

const WIDE = "(min-width: 900px)";

function useIsWide() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

function useMotionOff() {
  return useSyncExternalStore(motion.subscribe, () => !motion.enabled, () => false);
}

function ProcessStep({ step }: { step: Step }) {
  return (
    <div className="flex w-full flex-col">
      <span className="tl-num mb-[1vw] text-[1vw] leading-none tracking-[0.18em]">{step.number}</span>
      <h3 className={`tl-title-${step.id} text-[2.25vw] leading-[1.1]`}>{step.title}</h3>
      <p className={`tl-copy-${step.id} tl-muted w-[90%] pt-[1vw] text-[1.25vw] leading-[1.35]`}>{step.content}</p>
    </div>
  );
}

function CompactTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const motionOff = useMotionOff();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true },
          defaults: { ease: "none" },
        })
        .fromTo(trackRef.current, { xPercent: 0 }, { xPercent: -65 });
      if (motionOff) {
        gsap.set(".tl-line", { width: "100%" });
        return;
      }
      gsap.to(".tl-line", {
        width: "100%",
        ease: "none",
        scrollTrigger: { trigger: section, start: "top 25%", end: "bottom bottom", scrub: true },
      });
    }, section);
    return () => ctx.revert();
  }, [motionOff]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      if (motionOff) {
        for (const step of STEPS) {
          gsap.set(`.tl-stem-${step.id}`, { scaleY: 1 });
          gsap.set(`.tl-dot-${step.id}`, { scale: 1 });
          gsap.set(`.tl-title-${step.id}`, { opacity: 1, clearProps: "transform" });
          gsap.set(`.tl-copy-${step.id}`, { opacity: 1, clearProps: "transform" });
        }
        return;
      }
      const splits: SplitText[] = [];
      STEPS.forEach((step, index) => {
        gsap.set(`.tl-stem-${step.id}`, {
          scaleY: 0,
          transformOrigin: index % 2 === 0 ? "bottom bottom" : "top top",
        });
        gsap.set(`.tl-dot-${step.id}`, { scale: 0 });
      });
      const ranges: Array<[number, number]> = [[6, 26], [16, 36], [26, 46], [35, 55], [45, 65], [55, 75]];
      STEPS.forEach((step, index) => {
        const [start, end] = ranges[index];
        const titleSplit = new SplitText(`.tl-title-${step.id}`, { type: "lines", mask: "lines" });
        const copySplit = new SplitText(`.tl-copy-${step.id}`, { type: "lines", mask: "lines" });
        splits.push(titleSplit, copySplit);
        gsap
          .timeline({
            scrollTrigger: { trigger: section, start: `${start}% 30%`, end: `${end}% 50%`, scrub: true },
          })
          .to(`.tl-stem-${step.id}`, { scaleY: 1, duration: 0.4 })
          .to(`.tl-dot-${step.id}`, { scale: 1, duration: 0.4 }, "<")
          .fromTo(titleSplit.lines, { yPercent: 100 }, { yPercent: 0, duration: 1, stagger: 0.02, ease: "power2.out" })
          .fromTo(copySplit.lines, { yPercent: 100 }, { yPercent: 0, duration: 1, stagger: 0.02, ease: "power2.out" }, "<");
      });
      return () => {
        for (const split of splits) split.revert();
      };
    }, section);
    return () => ctx.revert();
  }, [motionOff]);

  return (
    <section ref={sectionRef} id="process" className="tl relative h-[200vw] w-full" aria-labelledby="process-title">
      <div className="sticky top-0 flex h-screen w-screen items-center overflow-hidden">
        <div ref={trackRef} className="mr-[2vw] flex h-[30vw] w-max items-center gap-[5vw] px-[5vw]">
          <div className="h-full w-[30vw] shrink-0 overflow-hidden rounded-[1vw]">
            <img
              src={asset("images/football/anugya training-1200.jpeg")}
              alt="A player in a blue number 33 shirt reaches for the ball on turf"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative h-full w-max">
            <div className="absolute top-[49%] left-0 flex w-full items-center">
              <div className="tl-active h-[.8vw] w-[.8vw] rounded-full" />
              <div className="tl-active tl-line h-px w-0 rounded-full" />
            </div>

            <div className="flex h-full w-full items-stretch">
              <div className="h-full w-[34vw] shrink-0 pt-[2vw]">
                <h2 id="process-title" className="w-[80%] text-[3vw] leading-[0.95]">
                  The process
                </h2>
                <p className="tl-muted mt-[1.5vw] w-[70%] text-[1.65vw] leading-none">Start to finish, 3 to 5 days</p>
              </div>

              <div className="flex h-full gap-x-[6vw]">
                {STEPS.map((step, index) => {
                  const side = index % 2 === 0 ? "top" : "bottom";
                  return (
                    <div key={step.id} className="relative h-full w-[22vw] shrink-0">
                      <div className={`tl-active tl-dot-${step.id} absolute top-[49%] left-0 aspect-square size-[1vw] translate-x-[-50%] rounded-full`} />
                      <div className={`tl-active tl-stem-${step.id} absolute left-0 h-[44%] w-px rounded-full ${side === "top" ? "bottom-[52%]" : "top-[52%]"}`} />
                      <div
                        className={`absolute left-0 w-full pl-[1.4vw] ${side === "top" ? "top-0 h-[45%] flex flex-col justify-end" : "bottom-0 h-[45%] flex flex-col justify-start pt-[1vw]"}`}
                      >
                        <ProcessStep step={step} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StackedTimeline() {
  return (
    <section className="tl tl-stack" aria-labelledby="process-title">
      <h2 className="tl-stack__title" id="process-title">
        The process
      </h2>
      <p className="tl-muted tl-stack__note">Start to finish, 3 to 5 days</p>
      <ol className="tl-stack__list">
        {STEPS.map((step) => (
          <li className="tl-stack__item" key={step.id}>
            <span className="tl-num">{step.number}</span>
            <h3>{step.title}</h3>
            <p className="tl-muted">{step.content}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProcessTimeline() {
  return useIsWide() ? <CompactTimeline /> : <StackedTimeline />;
}
