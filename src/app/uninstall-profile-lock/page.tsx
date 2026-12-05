import type { Metadata } from 'next';
import Link from 'next/link';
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
    <main className="relative min-h-screen overflow-hidden bg-[#F4FBF8] px-5 py-8 sm:px-8 lg:px-14 lg:py-12 flex flex-col justify-center">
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

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-3.5 text-slate-900 transition hover:opacity-80"
          >
            <img
              src="/apple-touch-icon.png"
              alt="Ahmad Blogs"
              className="h-14 w-14 rounded-2xl shadow-sm"
            />
            <span className="text-2xl font-extrabold tracking-tight">Ahmad Blogs</span>
          </Link>
        </div>

        <UninstallFeedbackForm />
      </div>
    </main>
  );
}
