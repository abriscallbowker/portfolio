"use client";

import {useGreetingReveal} from "@/components/greeting-reveal";
import {site} from "@/lib/site";
import {useReducedMotion} from "motion/react";
import {useEffect, useState, useSyncExternalStore} from "react";

const NAME = `I'm ${site.name}.`;

const REVEAL_MS = 1000;
const CHARACTER_MS = 300; // Matches greeting-reveal in globals.css.

function greetingForHour(hour: number) {
  if (hour >= 4 && hour < 12) return "Good morning,";
  if (hour >= 12 && hour < 17) return "Good afternoon,";
  return "Good evening,";
}

function greetingLine(greeting: string) {
  return greeting ? `${greeting} ${NAME}` : "";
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

    if (!greeting) return;

    if (reduceMotion) {
      complete();
      return;
    }

    const id = window.setTimeout(complete, REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [complete, greeting, reduceMotion, skipIntro]);

  const line = greetingLine(greeting);
  const staggerMs = (REVEAL_MS - CHARACTER_MS) / Math.max(1, line.length - 1);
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
                    style={{animationDelay: `${(start + index) * staggerMs}ms`}}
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
