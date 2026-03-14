"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function PageTransitionIndicator() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }

    const start = setTimeout(() => setActive(true), 0);
    const done = setTimeout(() => setActive(false), 480);

    return () => {
      clearTimeout(start);
      clearTimeout(done);
    };
  }, [pathname]);

  return <div className={`page-progress ${active ? "active" : ""}`} aria-hidden="true" />;
}
