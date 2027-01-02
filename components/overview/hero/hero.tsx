import Image from "next/image";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { words } from "./constants";

export default function Hero() {
  return (
    <section className="relative isolate w-full overflow-hidden">
      {/* Decorative: arcade grid + amber glow behind the headline. */}
      <div aria-hidden="true" className="bg-arcade-grid absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute -top-32 left-[8%] -z-10 h-72 w-[42rem] max-w-full rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mx-auto flex w-full max-w-7xl items-start gap-5 px-4 pt-10 pb-4 sm:px-6 sm:pt-14">
        <Image
          src="/logo.png"
          alt="GamestatsDB logo"
          width={64}
          height={64}
          priority
          className="mt-1 hidden shrink-0 drop-shadow-[0_0_22px_rgb(245_180_0/0.45)] md:block"
        />
        <div className="min-w-0">
          <h1 className="text-brand-gradient pb-1 text-[clamp(2.1rem,5.5vw,3.5rem)] font-bold leading-[1.08] tracking-tight">
            Live stats for every game on Steam.
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/85 sm:text-lg">
            GamestatsDB tracks what Steam is playing and buying right now: most
            played games, top sellers and the best current deals, refreshed
            every few hours.
          </p>
          <p className="mt-2 text-base text-muted-foreground sm:text-lg">
            Search for{" "}
            <TypingAnimation
              words={words}
              showCursor
              loop
              className="font-semibold leading-normal text-primary"
            />
          </p>
        </div>
      </div>
    </section>
  );
}
