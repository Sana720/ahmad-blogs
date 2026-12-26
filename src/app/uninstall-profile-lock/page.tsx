import type { Metadata } from 'next';
import Link from 'next/link';
import Script from 'next/script';
import UninstallFeedbackForm from './UninstallFeedbackForm';

export const metadata: Metadata = {
  title: 'Uninstall Feedback — Google Chrome Profile Lock | Ahmad Blogs',
  description:
    'Share quick feedback on why you uninstalled Google Chrome Profile Lock so we can make it better.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function UninstallProfileLockPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F4FBF8] px-4 py-6 sm:px-8 lg:px-12 lg:py-10 flex flex-col justify-center">
      <Script
        src="https://quge5.com/88/tag.min.js"
        data-zone="327818"
        strategy="afterInteractive"
        data-cfasync="false"
      />
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-32 h-[520px] w-[520px] rounded-full bg-emerald-200/45 blur-3xl" />
        <div className="absolute -bottom-36 -right-24 h-[560px] w-[560px] rounded-full bg-teal-200/40 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(#10b981 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-slate-900 transition hover:opacity-80"
          >
            <img
              src="/apple-touch-icon.png"
              alt="Ahmad Blogs"
              className="h-10 w-10 rounded-xl shadow-xs"
            />
            <span className="text-xl font-extrabold tracking-tight">Ahmad Blogs</span>
          </Link>
        </div>

        <UninstallFeedbackForm />
      </div>
    </main>
  );
}
