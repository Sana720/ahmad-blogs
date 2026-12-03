import type { Metadata } from 'next';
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
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:py-20">
      <div className="mx-auto w-full max-w-lg">
        <UninstallFeedbackForm />
      </div>
    </main>
  );
}
