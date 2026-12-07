'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

const REASONS = [
  'Forgot password / got locked out',
  "Bug or didn't work as expected",
  'Too expensive / needed PRO features',
  'Missing a feature I needed',
  'Slowed down Chrome or caused issues',
  'Only needed it temporarily',
  'Switched to another extension',
  'Other',
] as const;

export default function UninstallFeedbackForm() {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleCopyCoupon() {
    try {
      await navigator.clipboard.writeText('COMEBACK10');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!selectedReason && !details.trim()) {
      setError('Please select a reason or share a quick note before sending.');
      return;
    }

    if (selectedReason === 'Other' && !details.trim()) {
      setError('Please share a quick note in the text box when selecting "Other".');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address so we can reply.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/uninstall-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: selectedReason,
          details: details.trim(),
          email: email.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Something went wrong. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Network error. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left Column */}
      <div className="lg:col-span-5">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
          <svg
            className="h-3.5 w-3.5 text-emerald-700"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
          <span>Google Chrome Profile Lock</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-[1.15]">
          Before you go,
          <br />
          can we fix it?
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Over 10,000 people protect their profiles with us. If you got locked out or hit a snag,
          we can help you recover right away.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <a
            href="https://www.ahmadblogs.com/products/google-chrome-profile-lock"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-700 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
          >
            <svg
              className="h-4 w-4 text-emerald-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            <span>Reinstall Extension</span>
          </a>
          <a
            href="https://chromewebstore.google.com/detail/google-chrome-profile-loc/bmbbfecnhkbkealeikkbejhjcnfmdjcn/reviews?hl=en&authuser=0"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>Leave a Review</span>
          </a>
        </div>

        <div className="mt-5 rounded-2xl border-2 border-emerald-500 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 shadow-md shadow-emerald-100/70">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
              <span>Special Offer • 10% Off PRO</span>
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">Limited-time winback</span>
          </div>

          <p className="text-base font-extrabold text-slate-900">
            Unlock all PRO features for 10% less
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            Copy the code below and apply it at checkout.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-white px-3 py-1.5 shadow-xs">
              <span className="font-mono text-sm font-extrabold tracking-wider text-emerald-800">
                COMEBACK10
              </span>
              <button
                type="button"
                onClick={handleCopyCoupon}
                className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-200 cursor-pointer"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <a
              href="https://www.ahmadblogs.com/products/google-chrome-profile-lock"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              Claim 10% Off PRO →
            </a>
          </div>
        </div>
      </div>

      {/* Right Column Card */}
      <div className="lg:col-span-7">
        {submitted ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-lg shadow-slate-200/50 sm:p-10">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.2}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Thank you for your feedback!</h2>
            <p className="mt-2 text-sm text-slate-600">
              We genuinely appreciate you taking a moment to help us improve Google Chrome Profile
              Lock.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://www.ahmadblogs.com/products/google-chrome-profile-lock"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Reinstall Extension
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Contact Support
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-7">
            <h2 className="mb-4 text-xl font-bold text-slate-900 sm:text-2xl">
              Mind telling us why you uninstalled?
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <fieldset className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <legend className="sr-only">Reason for uninstalling</legend>
                {REASONS.map((reason) => {
                  const isSelected = selectedReason === reason;
                  return (
                    <label
                      key={reason}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-2.5 text-sm transition ${
                        isSelected
                          ? 'border-emerald-700 bg-emerald-50/70 text-slate-900 ring-1 ring-emerald-700'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70'
                      }`}
                    >
                      <input
                        type="radio"
                        name="uninstall-reason"
                        value={reason}
                        checked={isSelected}
                        onChange={() => setSelectedReason(reason)}
                        className="h-4 w-4 shrink-0 border-slate-300 text-emerald-700 accent-emerald-700 focus:ring-emerald-700"
                      />
                      <span className="font-medium leading-snug">{reason}</span>
                    </label>
                  );
                })}
              </fieldset>

              <div>
                <label htmlFor="feedback-details" className="sr-only">
                  Additional feedback
                </label>
                <textarea
                  id="feedback-details"
                  rows={2}
                  value={details}
                  required={selectedReason === 'Other'}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={
                    selectedReason === 'Other'
                      ? 'Please tell us why you uninstalled (Required for Other)'
                      : "Anything else you'd like to share? (Optional)"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label htmlFor="feedback-email" className="sr-only">
                  Your email
                </label>
                <input
                  id="feedback-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email (required, so we can reply or help)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-700 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Feedback'}
              </button>
            </form>

            <div className="mt-4 text-center">
              <Link
                href="/contact"
                className="text-sm font-medium text-slate-500 underline underline-offset-2 hover:text-slate-700"
              >
                Contact Support
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
