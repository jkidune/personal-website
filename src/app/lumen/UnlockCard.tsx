"use client";

import dynamic from "next/dynamic";

// The steps read saved progress from this device, so they render in the browser only.
const LumenUnlock = dynamic(() => import("./LumenUnlock"), {
  ssr: false,
  loading: () => (
    <section className="lm-card lm-card-loading" aria-busy="true">
      <div className="lm-progress" aria-hidden="true">
        <span className="is-current" />
        <span />
        <span />
      </div>
      <p className="lm-card-meta">
        <span>Loading the steps…</span>
      </p>
    </section>
  ),
});

export default function UnlockCard() {
  return <LumenUnlock />;
}
