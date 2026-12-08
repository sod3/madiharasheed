"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Info, Loader2, Mail, ShieldCheck } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+\.[^\s@]{2,}$/;

function validateEmail(value: string): string {
  const clean = value.trim().toLowerCase();
  if (!clean) return "Please enter your email address.";
  if (clean.length > 254 || !EMAIL_PATTERN.test(clean) || clean.includes("..")) {
    return "Please enter a valid email address (for example, name@example.com).";
  }
  return "";
}

type Feedback = {
  tone: "success" | "info" | "error";
  message: string;
  email?: string;
  unsubscribeToken?: string;
};

function extractToken(unsubscribeUrl?: string): string {
  if (!unsubscribeUrl) return "";
  try {
    const parsed = new URL(unsubscribeUrl, "http://localhost");
    return parsed.searchParams.get("t") ?? "";
  } catch {
    return "";
  }
}

export function NewsletterSubscribeForm({ source = "newsletter" }: { source?: string }) {
  const emailId = useId();
  const errorId = useId();
  const consentId = useId();

  const [emailValue, setEmailValue] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [unsubBusy, setUnsubBusy] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const cleanEmail = emailValue.trim().toLowerCase();
    const emailValidation = validateEmail(cleanEmail);
    if (emailValidation) {
      setEmailError(emailValidation);
      setFeedback({ tone: "error", message: emailValidation });
      return;
    }
    if (!consent) {
      setEmailError("");
      setFeedback({
        tone: "error",
        message: "Please confirm your consent to receive newsletter emails.",
      });
      return;
    }

    setBusy(true);
    setEmailError("");
    setFeedback(null);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          consent: "yes",
          source,
          website: honeypot,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        message?: string;
        status?: string;
        unsubscribeUrl?: string;
      };

      if (response.ok) {
        setFeedback({
          tone: "success",
          message: body.message || "You’re subscribed! Thank you for joining.",
          email: cleanEmail,
          unsubscribeToken: extractToken(body.unsubscribeUrl),
        });
        setEmailValue("");
        setConsent(false);
        return;
      }

      if (response.status === 409) {
        setFeedback({
          tone: "info",
          message: body.message || "You’re already subscribed with this email address.",
          email: cleanEmail,
        });
        return;
      }

      setFeedback({
        tone: "error",
        message: body.message || "Your subscription could not be saved. Please try again.",
      });
    } catch {
      setFeedback({
        tone: "error",
        message: "Network error while subscribing. Please check your connection and try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickUnsubscribe() {
    if (!feedback?.unsubscribeToken || unsubBusy) return;
    setUnsubBusy(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "unsubscribe",
          token: feedback.unsubscribeToken,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string };
      if (response.ok) {
        setFeedback({
          tone: "info",
          message: body.message || "You’ve been unsubscribed.",
        });
      } else {
        setFeedback({
          tone: "error",
          message: body.message || "Could not complete unsubscribe right now.",
        });
      }
    } catch {
      setFeedback({
        tone: "error",
        message: "Network error while unsubscribing. Please try again.",
      });
    } finally {
      setUnsubBusy(false);
    }
  }

  if (feedback?.tone === "success") {
    return (
      <div className="nl-success-box" role="status" aria-live="polite">
        <div className="nl-success-icon" aria-hidden="true">
          <CheckCircle2 size={24} strokeWidth={1.85} />
        </div>
        <h3>Welcome to the readership</h3>
        <p>{feedback.message}</p>
        {feedback.email && <p className="nl-email-pill">{feedback.email}</p>}
        <div className="nl-success-actions">
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setFeedback(null);
              setEmailError("");
            }}
          >
            Subscribe another address
          </button>
          {feedback.unsubscribeToken && (
            <button
              type="button"
              className="nl-unsub-inline"
              disabled={unsubBusy}
              onClick={handleQuickUnsubscribe}
            >
              {unsubBusy ? "Unsubscribing…" : "Unsubscribe"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className="nl-form" onSubmit={handleSubmit} noValidate aria-busy={busy}>
      <label className="sr" aria-hidden="true">
        Leave this field empty
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </label>

      <div className="nl-field">
        <label htmlFor={emailId} className="nl-label">
          Email address
        </label>
        <div className={`nl-input-wrap${emailError ? " has-error" : ""}`}>
          <Mail size={18} strokeWidth={1.7} className="nl-input-icon" aria-hidden="true" />
          <input
            id={emailId}
            type="email"
            name="email"
            value={emailValue}
            onChange={(event) => {
              const next = event.target.value;
              setEmailValue(next);
              if (emailError) setEmailError(validateEmail(next));
              if (feedback?.tone === "error" || feedback?.tone === "info") setFeedback(null);
            }}
            onBlur={() => {
              if (emailValue.trim()) setEmailError(validateEmail(emailValue));
            }}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            required
            aria-invalid={emailError ? "true" : undefined}
            aria-describedby={emailError ? errorId : undefined}
          />
        </div>
        {emailError && (
          <p id={errorId} className="nl-field-error">
            {emailError}
          </p>
        )}
      </div>

      <label htmlFor={consentId} className="nl-consent">
        <input
          id={consentId}
          name="consent"
          type="checkbox"
          checked={consent}
          onChange={(event) => {
            setConsent(event.target.checked);
            if (event.target.checked && feedback?.tone === "error") setFeedback(null);
          }}
        />
        <span>
          I agree to receive essays, updates, and workshop notes by email, and I can unsubscribe at any time.{" "}
          <Link href="/privacy" prefetch={false}>
            Privacy policy
          </Link>
        </span>
      </label>

      <button type="submit" className="nl-submit" disabled={busy}>
        {busy ? (
          <>
            <Loader2 size={17} className="nl-spin" aria-hidden="true" />
            <span>Subscribing…</span>
          </>
        ) : (
          <>
            <span>Subscribe</span>
            <ArrowRight size={17} className="nl-arrow" aria-hidden="true" />
          </>
        )}
      </button>

      {feedback && (
        <div
          className={`nl-alert nl-alert-${feedback.tone}`}
          role={feedback.tone === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {feedback.tone === "info" ? (
            <Info size={17} aria-hidden="true" />
          ) : (
            <AlertCircle size={17} aria-hidden="true" />
          )}
          <div>
            <p>{feedback.message}</p>
            {feedback.tone === "info" && (
              <Link href="/newsletter#manage" className="nl-alert-link" prefetch={false}>
                Manage or unsubscribe
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="nl-card-foot">
        <span>
          <ShieldCheck size={14} aria-hidden="true" /> Respectful cadence · Zero spam
        </span>
        <Link href="/newsletter#manage" prefetch={false}>
          Unsubscribe
        </Link>
      </div>
    </form>
  );
}

export function NewsletterUnsubscribeForm() {
  const emailId = useId();
  const [emailValue, setEmailValue] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  async function handleUnsubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const cleanEmail = emailValue.trim().toLowerCase();
    const emailValidation = validateEmail(cleanEmail);
    if (emailValidation) {
      setFeedback({ ok: false, message: emailValidation });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "unsubscribe_email",
          email: cleanEmail,
          website: honeypot,
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { message?: string };
      setFeedback({
        ok: response.ok,
        message: body.message || "The request could not be completed. Please try again.",
      });
      if (response.ok) setEmailValue("");
    } catch {
      setFeedback({ ok: false, message: "Network error while unsubscribing. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="nl-manage-form" onSubmit={handleUnsubscribe} noValidate aria-busy={busy}>
      <label className="sr" aria-hidden="true">
        Leave empty
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </label>
      <div className="nl-manage-row">
        <label htmlFor={emailId} className="sr">
          Email address to unsubscribe
        </label>
        <input
          id={emailId}
          type="email"
          name="email"
          value={emailValue}
          onChange={(event) => setEmailValue(event.target.value)}
          placeholder="Enter your subscribed email address"
          autoComplete="email"
          maxLength={254}
          required
        />
        <button type="submit" className="button outline" disabled={busy}>
          {busy ? "Processing…" : "Unsubscribe"}
        </button>
      </div>
      {feedback && (
        <p className={feedback.ok ? "status" : "status error"} role={feedback.ok ? "status" : "alert"}>
          {feedback.message}
        </p>
      )}
    </form>
  );
}
