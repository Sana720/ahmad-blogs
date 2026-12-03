'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

const REASONS = [
  'I forgot my password / got locked out',
  "It didn't work as expected (bug or issue)",
  'Missing a feature I needed',
  'I only needed it temporarily',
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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!selectedReason && !details.trim()) {
      setError('Please select a reason or share a quick note before sending.');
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

  if (submitted) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-900">Thank you for your feedback!</h2>
        <p className="mt-2 text-sm text-slate-600">
          We genuinely appreciate you taking a moment to help us improve Google Chrome Profile Lock.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://www.ahmadblogs.com/products/google-chrome-profile-lock"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Reinstall Extension
          </a>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          We&apos;re sorry to see you go!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Your feedback helps us improve Google Chrome Profile Lock. Mind telling us why you
          uninstalled?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Reason for uninstalling</legend>
          {REASONS.map((reason) => {
            const isSelected = selectedReason === reason;
            return (
              <label
                key={reason}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/60 text-slate-900 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70'
                }`}
              >
                <input
                  type="radio"
                  name="uninstall-reason"
                  value={reason}
                  checked={isSelected}
                  onChange={() => setSelectedReason(reason)}
                  className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span className="font-medium">{reason}</span>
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
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Anything else you'd like to share? (Optional)"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div>
          <label htmlFor="feedback-email" className="sr-only">
            Your email
          </label>
          <input
            id="feedback-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email (optional, if you'd like a reply or help)"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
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
          className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Sending...' : 'Send Feedback'}
        </button>
      </form>

      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500 sm:text-sm">
        Got locked out or hit a bug?{' '}
        <Link href="/contact" className="font-medium text-blue-600 hover:underline">
          Contact support
        </Link>{' '}
        or{' '}
        <a
          href="https://www.ahmadblogs.com/products/google-chrome-profile-lock"
          className="font-medium text-blue-600 hover:underline"
        >
          reinstall anytime
        </a>
        .
      </p>
    </div>
  );
}
