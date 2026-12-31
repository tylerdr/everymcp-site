"use client";

import { FormEvent, useEffect, useState } from "react";

const UNCONFIRMED = "We could not confirm whether your request was saved. If you retry, use the same details.";

type LeadFormProps = {
  compact?: boolean;
  className?: string;
  intent?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
  successMessage?: string;
};

export function LeadForm({
  compact = false,
  className = "",
  intent = "catalog",
  messagePlaceholder = "What are you trying to connect, launch, or evaluate?",
  submitLabel = "Share my evaluation question",
  successMessage = "Your request is confirmed and saved."
}: LeadFormProps) {
  const [status, setStatus] = useState<"unavailable" | "idle" | "submitting" | "success" | "duplicate" | "error">("unavailable");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function checkAvailability() {
      try {
        const response = await fetch("/api/lead", { cache: "no-store", signal: controller.signal });
        if (response.ok && (await response.json()).available === true && !controller.signal.aborted) {
          setStatus("idle");
        }
      } catch {
        // The free resource stays available if the configuration check fails.
      }
    }
    void checkAvailability();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
          intent,
          consent: formData.get("consent") === "on"
        })
      });
      const payload = await response.json();
      const confirmation = payload?.confirmation?.status;
      if (response.ok && payload?.ok === true && (confirmation === "confirmed" || confirmation === "already_registered")) {
        setStatus(confirmation === "confirmed" ? "success" : "duplicate");
        return;
      }
      if (payload?.available === false) {
        setStatus("unavailable");
        setError("The inquiry form is no longer available. This attempt was not saved.");
        return;
      }
      setStatus("error");
      setError(typeof payload?.error === "string" ? payload.error : UNCONFIRMED);
    } catch {
      setStatus("error");
      setError(UNCONFIRMED);
    }
  }

  return (
    <section className={`space-y-4 ${className}`}>
      {compact && (
        <p className="text-sm leading-6 text-slate-600">
          See which details come from publishers and what to verify before choosing a server.
        </p>
      )}
      {status === "success" || status === "duplicate" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4" aria-live="polite">
          <p className="text-sm font-semibold text-emerald-900">
            {status === "success" ? successMessage : "A request already exists for this email and topic. Any new details may not have been saved."}
          </p>
          <a className="mt-3 inline-flex font-bold text-emerald-800 underline underline-offset-2" href="/methodology">
            Read the methodology follow-up →
          </a>
        </div>
      ) : (
        <a className="inline-block text-sm font-bold text-primary underline underline-offset-2" href="/methodology">
          Read the free catalog methodology
        </a>
      )}

      {(status === "idle" || status === "submitting" || status === "error") && (
        <form className="space-y-3" onSubmit={handleSubmit}>
          <p className="text-sm font-semibold">Optional inquiry</p>
          <label className="block text-sm font-semibold text-slate-700">
            Name
            <input name="name" required minLength={2} maxLength={120} autoComplete="name" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Email
            <input name="email" required type="email" maxLength={254} autoComplete="email" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Context
            <textarea name="message" maxLength={2000} rows={compact ? 3 : 4} placeholder={messagePlaceholder} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="flex items-start gap-2 text-xs leading-5 text-slate-600">
            <input name="consent" required type="checkbox" className="mt-1" />
            <span>I agree to receive transactional follow-up about this inquiry.</span>
          </label>
          <button type="submit" disabled={status === "submitting"} className="inline-flex rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-sky disabled:cursor-not-allowed disabled:opacity-60">
            {status === "submitting" ? "Saving request…" : submitLabel}
          </button>
        </form>
      )}
      {error && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}
    </section>
  );
}
