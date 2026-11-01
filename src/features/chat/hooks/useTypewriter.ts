"use client";

import { useEffect, useState } from "react";

// Qoraalka si siman ayuu u muuqdaa (sidii Claude/ChatGPT), xitaa haddii model-ku hal mar soo diro.
export function useTypewriter(full: string) {
  const [n, setN] = useState(full.length);
  const caughtUp = n >= full.length;

  useEffect(() => {
    if (caughtUp) return;
    let raf = 0;
    const tick = () => {
      setN((c) => {
        const back = full.length - c;
        if (back <= 0) return c;
        return Math.min(full.length, c + Math.max(1, Math.ceil(back / 25)));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [full, caughtUp]);

  return { text: full.slice(0, n), typing: !caughtUp };
}
