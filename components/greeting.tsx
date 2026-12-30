"use client";

import {useGreetingReveal} from "@/components/greeting-reveal";
import {site} from "@/lib/site";
import {useReducedMotion} from "motion/react";
import {useEffect, useState, useSyncExternalStore} from "react";

const NAME = `I'm ${site.name}.`;

export const greetingReveal = {
  stagger: 0.035,
  duration: 0.3,
} as const;

function greetingForHour(hour: number) {
  if (hour >= 4 && hour < 12) return "Good morning,";
  if (hour >= 12 && hour < 17) return "Good afternoon,";
  return "Good evening,";
}

function greetingLine(greeting: string) {
  return greeting ? `${greeting} ${NAME}` : "";
}

function greetingRevealMs(length: number) {
  if (length === 0) return 0;
  return ((length - 1) * greetingReveal.stagger + greetingReveal.duration) * 1000;
}

// Render an empty greeting on the server until the visitor’s local time is available.
const subscribe = () => () => {};
const localGreeting = () => greetingForHour(new Date().getHours());
const serverGreeting = () => "";

export function Greeting() {
  const {played, complete} = useGreetingReveal();
  const [skipIntro] = useState(played);
  const reduceMotion = useReducedMotion();
  const greeting = useSyncExternalStore(subscribe, localGreeting, serverGreeting);

  useEffect(() => {
    if (skipIntro) return;

    const line = greetingLine(greeting);
    if (!line) return;

    if (reduceMotion) {
      complete();
      return;
    }

    const id = window.setTimeout(complete, greetingRevealMs(line.length));
    return () => window.clearTimeout(id);
  }, [complete, greeting, reduceMotion, skipIntro]);

  const line = greetingLine(greeting);
  const reveal = Boolean(line && !skipIntro && !reduceMotion);

  return (
    <p className="min-h-6 text-body-md text-ink">
      {reveal ? (
        <span className="greeting" aria-label={line}>
          {Array.from(line.matchAll(/\S+/g), ({0: word, index: start}) => (
            <span key={start} aria-hidden="true">
              {start > 0 && " "}
              <span className="inline-flex">
                {word.split("").map((character, index) => (
                  <span
                    className="greeting__character"
                    key={index}
                    style={{animationDelay: `${(start + index) * greetingReveal.stagger}s`}}
                  >
                    {character}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      ) : (
        <span>{line}</span>
      )}
    </p>
  );
}
