"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startFluid } from "./fluid";

export default function FluidStage({
  className = "",
  seed = 0,
  children,
}: {
  className?: string;
  seed?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return startFluid(ref.current, seed);
  }, [seed]);

  return (
    <div ref={ref} className={`lm-stage ${className}`}>
      <canvas aria-hidden="true" />
      {children}
    </div>
  );
}
