"use client";

import { useEffect, useRef, useState } from "react";
import Navbar from "@/sections/navbar";
import { ChromeCTA, STORE_URL } from "@/app/_components/cta";
import { track } from "@/app/_components/track";
import { useT } from "@/app/i18n/I18nProvider";
import { navHref } from "@/app/i18n/config";
import type { Strings } from "@/app/i18n/pages/uninstall";

// Native uninstall feedback form. Posts to the existing Google Form's
// `formResponse` endpoint, so responses still land in the same Google Sheet —
// we just replace the embedded survey iframe with a one-tap UI.
//
// Field map (from the live form's FB_PUBLIC_LOAD_DATA_). Only `reason` is
// required by the form, so a reason-only submission is accepted.
const FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSdv2e6cdee5tguj0Fh1iS7QWcAmAp8dHTDkx0rqvyfVAq-MKw/formResponse";
const ENTRY = {
  howLong: "entry.1196327013", // multiple choice
  reason: "entry.1593236698", // checkbox (required)
  bug: "entry.1611518770", // paragraph: "What is not working properly?"
  feature: "entry.1989106553", // paragraph: "Any feature you'd want us to build"
  email: "entry.1449538150", // short text
  // Never shown to users: filled from the extension's uninstall link (`uid`,
  // `v`) so each response can be matched to its row in the analytics sheet's
  // Uninstalls tab and split by extension version.
  userId: "entry.1347013990", // short text: "User ID"
  version: "entry.51658440", // short text: "Extension Version"
} as const;

// Logs the extension's uninstall redirect (uid, version, …) to the analytics sheet.
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbywUx7pWZrqF8dQRHWewNlAo8CVMVAX2Tq2XjVpNhPs-JDm7lOJHrKk5eAuBfVfkmhFnw/exec";

type Followup = "bug" | "feature" | "platform" | "other";

// `value` is the exact checkbox option string the Google Form expects, or
// `{ other: "…" }` to send it through Forms' "Other" option with that text.
// To give an `other` reason its own option, add it to the form first, then
// switch `value` to that exact string — Forms drops values it doesn't list.
// Displayed text (label, prompt, placeholder) comes from `s.reasons[key]`;
// `key` and `value` are what gets submitted and stay English.
type Reason = {
  key: keyof Strings["reasons"];
  emoji: string;
  value: string | { other: string };
  followup: Followup;
  recoverable: boolean;
};

const REASONS: Reason[] = [
  {
    key: "broken",
    emoji: "🐞",
    value: "Not working properly",
    followup: "bug",
    recoverable: true,
  },
  {
    key: "translations",
    emoji: "🔤",
    value: { other: "Poor translations" },
    followup: "other",
    recoverable: true,
  },
  {
    key: "platform",
    emoji: "🧩",
    value: "Not present on my preferred platform (please mention which so that we can add it for you)",
    followup: "platform",
    recoverable: true,
  },
  {
    key: "missing",
    emoji: "✨",
    value: "Missing features",
    followup: "feature",
    recoverable: true,
  },
  {
    key: "switched",
    emoji: "🔁",
    value: { other: "Switched to another tool" },
    followup: "other",
    recoverable: false,
  },
  {
    key: "trying",
    emoji: "👋",
    value: { other: "Just trying it out" },
    followup: "other",
    recoverable: false,
  },
  {
    key: "other",
    emoji: "💬",
    value: { other: "Something else" },
    followup: "other",
    recoverable: false,
  },
];

// `value` is the exact answer string the Google Form expects (submitted as-is);
// the displayed label comes from `s.howLong[key]`.
const HOW_LONG: { key: keyof Strings["howLong"]; value: string }[] = [
  { key: "lessThanDay", value: "Less than a day" },
  { key: "lessThanWeek", value: "Less than a week" },
  { key: "oneToThreeWeeks", value: "1-3 weeks" },
  { key: "oneToThreeMonths", value: "1-3 months" },
];

type Snapshot = { reasonKey: string | null; detail: string; howLong: string | null; email: string };

// URL-encoded body for the Google Form. Empty optional fields are left out.
function buildBody(s: Snapshot): string {
  const r = REASONS.find((x) => x.key === s.reasonKey);
  if (!r) return "";
  const p = new URLSearchParams();
  const detail = s.detail.trim();
  if (typeof r.value === "string") {
    p.append(ENTRY.reason, r.value);
  } else {
    p.append(ENTRY.reason, "__other_option__");
    p.append(`${ENTRY.reason}.other_option_response`, detail ? `${r.value.other}: ${detail}` : r.value.other);
  }
  if (detail && r.followup === "bug") p.append(ENTRY.bug, detail);
  if (detail && r.followup === "feature") p.append(ENTRY.feature, detail);
  if (detail && r.followup === "platform") p.append(ENTRY.feature, `Platform request: ${detail}`);
  if (s.howLong) p.append(ENTRY.howLong, s.howLong);
  if (s.email.trim()) p.append(ENTRY.email, s.email.trim());
  const page = new URLSearchParams(window.location.search);
  const uid = page.get("uid");
  const version = page.get("v");
  if (uid) p.append(ENTRY.userId, uid);
  if (version) p.append(ENTRY.version, version);
  return p.toString();
}

// Forward the extension's uninstall redirect params to the analytics sheet.
// Reads location directly (not useSearchParams) so the page needs no Suspense
// boundary and its static HTML renders the form before any JS runs.
function logUninstallRedirect() {
  const params = Object.fromEntries(new URLSearchParams(window.location.search).entries());
  if (!params.uid) return;

  const payload = {
    eventType: "uninstall_redirect",
    analyticsCategory: "uninstall",
    timestamp: new Date().toISOString(),
    ...params,
  };
  const requestBody = JSON.stringify({ payload });
  const body = new Blob([requestBody], { type: "text/plain;charset=UTF-8" });

  if (!navigator.sendBeacon(APPS_SCRIPT_URL, body)) {
    fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: requestBody,
      keepalive: true,
    }).catch(() => {
      /* user is gone; nothing to do */
    });
  }
}

const fieldClass =
  "w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border)] px-4 py-3 text-[var(--text)] placeholder:text-[var(--text-dim)] focus:outline-none focus:border-[var(--magenta)] transition-colors";
const primaryButton =
  "rounded-full text-white font-medium h-12 px-8 inline-flex items-center justify-center hover:scale-[1.03] transition-transform duration-200 shadow-lg shadow-purple-500/20";

export default function UninstallContent({ s }: { s: Strings }) {
  const { locale } = useT();
  const [reasonKey, setReasonKey] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [howLong, setHowLong] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  // Bumped on every reason tap so the follow-up scrolls into view and takes focus.
  const [focusTick, setFocusTick] = useState(0);
  const followupRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);

  const uninstallLogSentRef = useRef(false);
  const submittedRef = useRef(false);
  // Latest field values, mirrored into a ref so the page-exit fallback can read
  // them without re-registering its listener on every keystroke.
  const snap = useRef<Snapshot>({ reasonKey: null, detail: "", howLong: null, email: "" });
  useEffect(() => {
    snap.current = { reasonKey, detail, howLong, email };
  }, [reasonKey, detail, howLong, email]);

  const selected = REASONS.find((r) => r.key === reasonKey) || null;

  useEffect(() => {
    // page.tsx is switching to the user's language: that page logs instead.
    if ((window as { __funlingoUninstallRedirect?: boolean }).__funlingoUninstallRedirect) return;
    if (uninstallLogSentRef.current) return;
    uninstallLogSentRef.current = true;
    logUninstallRedirect();
    track("uninstall_view");
  }, []);

  // The Crisp chat bubble (loaded site-wide in RootShell) sits on top of the
  // form here, so hide it on this page and bring it back on the way out.
  useEffect(() => {
    const w = window as unknown as { $crisp?: unknown[][] };
    w.$crisp?.push(["do", "chat:hide"]);
    return () => {
      w.$crisp?.push(["do", "chat:show"]);
    };
  }, []);

  // Page-exit safety net: if a reason was picked but never sent, save what the
  // user filled in as the tab closes. The email is left out: they never
  // pressed Send, so they didn't agree to be contacted (and it may be
  // half-typed). `submittedRef` guarantees we never write two rows.
  // (pagehide only — a visibilitychange flush would fire when the user merely
  // switches tabs, e.g. to copy a video link, and cut their answer short.)
  useEffect(() => {
    const flush = () => {
      if (submittedRef.current || !snap.current.reasonKey) return;
      submittedRef.current = true;
      const body = new Blob([buildBody({ ...snap.current, email: "" })], { type: "application/x-www-form-urlencoded" });
      navigator.sendBeacon(FORM_ACTION, body);
      track("uninstall_feedback_unsent", {
        reason: snap.current.reasonKey,
        has_detail: snap.current.detail.trim().length > 0,
      });
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  // After a reason tap, bring the text box into view and put the cursor in it:
  // most people tapped a reason and never noticed the follow-up below the fold.
  useEffect(() => {
    if (!focusTick) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    followupRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    detailRef.current?.focus({ preventScroll: true });
  }, [focusTick]);

  function pickReason(key: string) {
    setFocusTick((n) => n + 1);
    if (key === reasonKey) return;
    // Keep anything already typed: switching reason shouldn't throw it away.
    setReasonKey(key);
    track("uninstall_reason_select", { reason: key });
  }

  const reinstallCta = (
    // ChromeCTA links to the store (which also fires the global install_click);
    // this records that it came from the uninstall page header.
    <span
      className="min-w-0"
      onClick={() => track("uninstall_reinstall_click", { placement: "header", reason: reasonKey ?? undefined })}
    >
      {/* On phones a long label (e.g. Czech) wraps to two lines instead of
          pushing the page wider; `!` beats ChromeCTA's inline styles. */}
      <ChromeCTA
        label={s.header.reinstall}
        variant="navPill"
        glyphSize={16}
        className="max-sm:whitespace-normal! max-sm:leading-tight! max-sm:text-[13px]! max-sm:px-3.5! max-sm:py-2.5! max-sm:gap-2!"
      />
    </span>
  );

  function submit() {
    if (!reasonKey) return;
    // Already saved on leave (the user came back via Back): don't write a
    // second row, just show the thank-you state.
    if (submittedRef.current) {
      setSubmitted(true);
      return;
    }
    submittedRef.current = true;
    // no-cors fire-and-forget: the response is opaque and there's nothing to
    // read back. keepalive lets it finish even if the tab closes right after.
    fetch(FORM_ACTION, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: buildBody(snap.current),
      keepalive: true,
    }).catch(() => {
      /* nothing to recover; the user already sees the thank-you state */
    });
    track("uninstall_feedback_submit", {
      reason: reasonKey,
      has_detail: detail.trim().length > 0,
      has_email: email.trim().length > 0,
    });
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex flex-col items-start relative fnl-root min-h-screen">
      <Navbar minimal action={reinstallCta} />

      <main className="flex flex-col w-full items-center py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col max-w-2xl w-full items-center gap-8">
          {!submitted ? (
            <>
              <div className="flex flex-col items-center gap-3 text-center">
                <h1 className="font-bold text-[var(--text)] text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-[var(--heading-h1-letter-spacing)]">
                  {s.form.title}
                </h1>
                <p className="text-[var(--text-dim)] text-lg sm:text-xl">
                  {s.form.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full" role="radiogroup" aria-label={s.form.reasonsAriaLabel}>
                {REASONS.map((r, i) => {
                  const active = reasonKey === r.key;
                  // An odd last button spans both columns instead of sitting alone.
                  const span = i === REASONS.length - 1 && REASONS.length % 2 === 1 ? "sm:col-span-2" : "";
                  return (
                    <button
                      key={r.key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => pickReason(r.key)}
                      className={`${span} flex items-center gap-3 text-left rounded-2xl border px-5 py-4 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--magenta)] ${
                        active
                          ? "border-[var(--magenta)] bg-[var(--pink-soft)] shadow-lg shadow-purple-500/15"
                          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--pink)] hover:bg-[var(--chip)]"
                      }`}
                    >
                      <span className="text-2xl leading-none" aria-hidden>
                        {r.emoji}
                      </span>
                      <span className="text-[var(--text)] font-medium text-base">{s.reasons[r.key].label}</span>
                    </button>
                  );
                })}
              </div>

              {selected && (
                <div
                  ref={followupRef}
                  className="w-full flex flex-col gap-5 rounded-2xl border-2 border-[var(--magenta)] bg-[var(--surface)] p-5 sm:p-6 shadow-xl shadow-purple-500/10 scroll-mt-24 scroll-mb-6 animate-slide-in"
                >
                  <div className="flex flex-col gap-3">
                    <label htmlFor="detail" className="text-[var(--text)] text-lg sm:text-xl font-semibold">
                      {s.reasons[selected.key].prompt}
                    </label>
                    {selected.followup === "platform" ? (
                      <input
                        id="detail"
                        ref={detailRef}
                        value={detail}
                        onChange={(e) => setDetail(e.target.value)}
                        placeholder={s.reasons[selected.key].placeholder}
                        className={`${fieldClass} text-base sm:text-lg py-4`}
                      />
                    ) : (
                      <textarea
                        id="detail"
                        ref={detailRef}
                        value={detail}
                        onChange={(e) => setDetail(e.target.value)}
                        placeholder={s.reasons[selected.key].placeholder}
                        rows={4}
                        className={`${fieldClass} text-base sm:text-lg resize-y min-h-[120px]`}
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-5">
                    <span className="text-[var(--text-dim)] text-sm">{s.form.howLongLabel}</span>
                    <div className="flex flex-wrap gap-2">
                      {HOW_LONG.map(({ key, value: h }) => (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={howLong === h}
                          onClick={() => setHowLong(howLong === h ? null : h)}
                          className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                            howLong === h
                              ? "border-[var(--magenta)] bg-[var(--pink-soft)] text-[var(--text)]"
                              : "border-[var(--border)] text-[var(--text-dim)] hover:border-[var(--pink)]"
                          }`}
                        >
                          {s.howLong[key]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="email" className="text-[var(--text-dim)] text-sm">
                      {s.form.emailLabel}
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={s.form.emailPlaceholder}
                      className={fieldClass}
                    />
                  </div>

                  <button type="button" onClick={submit} className={`${primaryButton} self-start`} style={{ background: "var(--grad)" }}>
                    {s.form.submit}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-5 text-center py-8 animate-slide-in">
              <div className="w-16 h-16 rounded-full bg-[var(--pink-soft)] border border-[var(--magenta)] flex items-center justify-center text-3xl text-[var(--magenta)]">
                ✓
              </div>
              <h1 className="text-[var(--text)] text-3xl sm:text-4xl font-bold">{s.thanks.title}</h1>
              <p className="text-[var(--text-dim)] text-lg max-w-md">
                {selected?.recoverable
                  ? s.thanks.recoverable
                  : s.thanks.notRecoverable}
              </p>
              {email.trim() && (
                <p className="text-[var(--text-dim)] text-sm">{s.thanks.emailNote.replace("{email}", email.trim())}</p>
              )}
              {selected?.recoverable && (
                <a
                  href={STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("uninstall_reinstall_click", { placement: "thanks", reason: reasonKey })}
                  className={primaryButton}
                  style={{ background: "var(--grad)" }}
                >
                  {s.thanks.reinstall}
                </a>
              )}
              <a href={navHref("/", locale)} className="text-[var(--text-dim)] hover:text-[var(--text)] text-sm transition-colors underline underline-offset-4">
                {s.thanks.backHome}
              </a>
            </div>
          )}
        </div>
      </main>

      {/* Transform-only entrance: content is never hidden behind an opacity fade. */}
      <style>{`
        @keyframes slide-in {
          0% { transform: translateY(12px); }
          100% { transform: translateY(0); }
        }
        .animate-slide-in { animation: slide-in 0.3s ease-out; }
      `}</style>
    </div>
  );
}
