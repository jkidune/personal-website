"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LUMEN, lumenFollowUrl, normaliseXIdentity } from "@/lib/lumen";

type Step = 1 | 2 | 3 | 4;

type Saved = {
  step: Step;
  xIdentity: string;
  name: string;
  email: string;
  figmaUrl?: string;
  emailed?: boolean;
  alreadyEmailed?: boolean;
};

const STORAGE_KEY = "lumen-unlock-v1";

const initial: Saved = {
  step: 1,
  xIdentity: "",
  name: "",
  email: "",
};

function readSaved(): Saved {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...initial, ...(JSON.parse(raw) as Partial<Saved>) };
  } catch {}
  return initial;
}

// Rendered on the client only (see UnlockCard.tsx), so it can read saved progress directly.
export default function LumenUnlock() {
  const [state, setState] = useState<Saved>(readSaved);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Progress is kept on this device only, so a reload doesn't lose it.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const update = (patch: Partial<Saved>) => setState((current) => ({ ...current, ...patch }));

  const goTo = (step: Step) => {
    setError("");
    update({ step });
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const submitRepost = (event: FormEvent) => {
    event.preventDefault();
    if (!normaliseXIdentity(state.xIdentity)) {
      setError("Add your X username, like @yourname, or the link to your quote post.");
      return;
    }
    goTo(3);
  };

  const submitEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!state.name.trim()) {
      setError("Please add your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) {
      setError("Please check your email address.");
      return;
    }

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/lumen/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: state.name,
          email: state.email,
          xIdentity: state.xIdentity,
          marketingOptIn,
          website: form.get("website") ?? "",
        }),
      });
      const data = (await response.json()) as {
        figmaUrl?: string;
        emailed?: boolean;
        alreadyEmailed?: boolean;
        error?: string;
      };
      if (!response.ok || !data.figmaUrl) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      update({
        figmaUrl: data.figmaUrl,
        emailed: Boolean(data.emailed),
        alreadyEmailed: Boolean(data.alreadyEmailed),
      });
      goTo(4);
    } catch {
      setError("I couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const doneCount = state.step - 1;

  return (
    <section className="lm-card" aria-labelledby="lm-step-title">
      <div className="lm-progress" aria-hidden="true">
        {[1, 2, 3].map((index) => (
          <span key={index} className={index <= doneCount ? "is-done" : index === state.step ? "is-current" : ""} />
        ))}
      </div>
      <div className="lm-card-meta">
        <span>{state.step < 4 ? `Step ${state.step} of 3` : "Unlocked"}</span>
        <span>{Math.min(doneCount, 3)} of 3 done</span>
      </div>

      {state.step === 1 && (
        <div className="lm-step">
          <h2 id="lm-step-title" ref={headingRef} tabIndex={-1}>
            Follow me on X
          </h2>
          <p>That&apos;s where the next free files and design breakdowns go up first.</p>
          <a
            className="lm-btn lm-btn-light lm-btn-block"
            href={lumenFollowUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <XLogo /> Follow @{LUMEN.xHandle}
          </a>
          <button
            type="button"
            className="lm-btn lm-btn-dark lm-btn-block"
            onClick={() => goTo(2)}
          >
            I&apos;ve followed, next step
          </button>
          <p className="lm-hint">Nothing here checks your follow. It runs on trust.</p>
        </div>
      )}

      {state.step === 2 && (
        <form className="lm-step" onSubmit={submitRepost} noValidate>
          <h2 id="lm-step-title" ref={headingRef} tabIndex={-1}>
            Repost the Lumen post
          </h2>
          <p>Repost it, or quote it with what you think, so more designers find it.</p>
          <a
            className="lm-btn lm-btn-light lm-btn-block"
            href={LUMEN.postUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <XLogo /> Open the post
          </a>
          <label className="lm-field">
            <span>Your X username</span>
            <input
              name="xIdentity"
              autoComplete="username"
              placeholder="@yourname"
              value={state.xIdentity}
              onChange={(event) => update({ xIdentity: event.target.value })}
              aria-describedby="lm-x-help"
            />
            <small id="lm-x-help">Or paste the link to your quote post.</small>
          </label>
          <ErrorLine message={error} />
          <div className="lm-row">
            <button type="button" className="lm-btn lm-btn-ghost" onClick={() => goTo(1)}>
              Back
            </button>
            <button type="submit" className="lm-btn lm-btn-dark lm-grow">
              I&apos;ve reposted, next step
            </button>
          </div>
        </form>
      )}

      {state.step === 3 && (
        <form className="lm-step" onSubmit={submitEmail} noValidate>
          <h2 id="lm-step-title" ref={headingRef} tabIndex={-1}>
            Where should I send it?
          </h2>
          <p>I&apos;ll email you the Figma link and show it here straight away.</p>
          <label className="lm-field">
            <span>Name</span>
            <input
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={state.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          </label>
          <label className="lm-field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={state.email}
              onChange={(event) => update({ email: event.target.value })}
            />
          </label>
          <label className="lm-check">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(event) => setMarketingOptIn(event.target.checked)}
            />
            <span>Also email me new free files and design notes, about once a month.</span>
          </label>
          <div className="lm-honeypot" aria-hidden="true">
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <ErrorLine message={error} />
          <div className="lm-row">
            <button type="button" className="lm-btn lm-btn-ghost" onClick={() => goTo(2)}>
              Back
            </button>
            <button type="submit" className="lm-btn lm-btn-light lm-grow" disabled={sending}>
              {sending ? "Unlocking…" : "Get the Figma file"}
            </button>
          </div>
          <p className="lm-hint">
            I only use your email to send the file, plus the monthly notes if you tick the box.
            Every email has a one-click unsubscribe.
          </p>
        </form>
      )}

      {state.step === 4 && state.figmaUrl && (
        <div className="lm-step">
          <h2 id="lm-step-title" ref={headingRef} tabIndex={-1}>
            It&apos;s yours.
          </h2>
          <p>
            {state.emailed
              ? `I've also sent the link to ${state.email}.`
              : state.alreadyEmailed
                ? `I sent the link to ${state.email} earlier today.`
                : "Bookmark the link below so you can find it again."}
          </p>
          <a
            className="lm-btn lm-btn-light lm-btn-block"
            href={state.figmaUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Lumen in Figma ↗
          </a>
          <p className="lm-hint">
            In Figma, choose Duplicate to your drafts to get your own copy you can edit.
          </p>
        </div>
      )}

      <p className="lm-card-foot" aria-live="polite">
        Saved on this device
      </p>
    </section>
  );
}

function ErrorLine({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="lm-error" role="alert">
      {message}
    </p>
  );
}

function XLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
