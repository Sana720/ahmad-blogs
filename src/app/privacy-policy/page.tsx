import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export const metadata = {
  title: "Privacy Policy | Ahmad Blogs",
  description:
    "Read the privacy policy for Ahmad Blogs. Learn how we collect, use, and protect your personal data, and your rights as a visitor or subscriber.",
  keywords: ["Privacy Policy", "Data Protection", "User Rights", "Cookies", "GDPR"],
  authors: [{ name: "Ahmad Sana" }],
  publisher: "Ahmad Blogs",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "Privacy Policy | Ahmad Blogs",
    description:
      "Read the privacy policy for Ahmad Blogs. Learn how we collect, use, and protect your personal data, and your rights as a visitor or subscriber.",
    url: "https://www.ahmadblogs.com/privacy-policy",
    type: "article",
    images: [
      {
        url: "/favicon.svg",
        width: 512,
        height: 512,
        alt: "Ahmad Blogs Logo",
      },
    ],
    siteName: "Ahmad Blogs",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Ahmad Blogs",
    description:
      "Read the privacy policy for Ahmad Blogs. Learn how we collect, use, and protect your personal data, and your rights as a visitor or subscriber.",
    images: ["/favicon.svg"],
    creator: "@ahmadblogs",
  },
  alternates: {
    canonical: "https://www.ahmadblogs.com/privacy-policy",
  },
};

const SECTIONS = [
  { id: "introduction", title: "1. Introduction" },
  { id: "information-we-collect", title: "2. Information We Collect" },
  { id: "newsletter", title: "3. Newsletter" },
  { id: "analytics", title: "4. Analytics & Tracking" },
  { id: "how-we-use", title: "5. How We Use Information" },
  { id: "data-sharing", title: "6. Data Sharing" },
  { id: "cookies", title: "7. Cookies" },
  { id: "adsense", title: "8. Google AdSense & Ads" },
  { id: "retention", title: "9. Data Retention & Security" },
  { id: "contact", title: "10. Contact Us" },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/60">
      <Header />

      {/* Hero Banner */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-white to-slate-50/80 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            <span>Legal &amp; Privacy</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#232946] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
            How Ahmad Blogs collects, uses, and protects your personal information.
          </p>
          <p className="mt-4 inline-block rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Effective date: 26 August 2025
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sticky Table of Contents */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  On This Page
                </h2>
                <nav className="space-y-1.5">
                  {SECTIONS.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      {s.title}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                <h3 className="text-sm font-bold text-[#232946]">Have a privacy question?</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Reach out anytime if you want to access, update, or delete your data.
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex items-center justify-center rounded-lg bg-[#3CB371] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2e945b]"
                >
                  Contact Support →
                </Link>
              </div>
            </div>
          </aside>

          {/* Policy Content */}
          <div className="space-y-6 lg:col-span-8">
            <section id="introduction" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">1. Introduction</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Welcome to ahmadblogs.com (&quot;the Site&quot;). Your privacy matters. This Privacy Policy explains what personal data we collect, why we collect it, and how we use and protect it. By using the Site, you agree to the collection and use of information in accordance with this policy.
              </p>
            </section>

            <section id="information-we-collect" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">2. Information We Collect</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We collect information you provide directly (for example, when you subscribe to the newsletter or send a message via the Contact form). This may include your name and email address. We also collect technical data automatically — such as IP address, browser type, pages visited, and referring URLs — using cookies and analytics tools.
              </p>
            </section>

            <section id="newsletter" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">3. Newsletter</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                If you subscribe to our newsletter we will store your email address and (optionally) name to send you updates. You can unsubscribe at any time using the link in the emails or by contacting us at the address below.
              </p>
            </section>

            <section id="analytics" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">4. Analytics and Tracking</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We use analytics tools to understand how visitors use the Site (for example, pageviews, session duration, and traffic sources). This helps us improve content such as how-to guides and articles about AI. Analytics data is aggregated and does not identify individual users. If you prefer not to be tracked, you can use browser settings or opt-out tools provided by the analytics provider.
              </p>
            </section>

            <section id="how-we-use" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">5. How We Use Information</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We use collected information to operate, maintain, and improve the Site, to send newsletters and updates when requested, and to respond to inquiries. We may also use data for internal analytics and security purposes.
              </p>
            </section>

            <section id="data-sharing" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">6. Data Sharing</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We do not sell personal data. We may share data with third-party service providers who perform services on our behalf (for example, email delivery or analytics). These providers are contractually required to safeguard your information.
              </p>
            </section>

            <section id="cookies" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">7. Cookies</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Cookies are used to remember user preferences, provide basic site functionality, and collect anonymous usage metrics. You can disable cookies in your browser, but some features of the Site may not function properly.
              </p>
            </section>

            <section id="adsense" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">8. Google AdSense &amp; Third-Party Advertising</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We may display advertisements served by Google AdSense and other third-party ad networks on the Site. Please be aware of the following:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 sm:text-base">
                <li>
                  Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to our website or other websites on the Internet.
                </li>
                <li>
                  Google&apos;s use of advertising cookies (such as the DoubleClick cookie) enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet.
                </li>
                <li>
                  Users may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://adssettings.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                  >
                    Google Ads Settings
                  </a>
                  . Alternatively, you can opt out of a third-party vendor&apos;s use of cookies for personalized advertising by visiting{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                  >
                    www.aboutads.info
                  </a>
                  .
                </li>
              </ul>
            </section>

            <section id="retention" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">9. Data Retention and Security</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                We retain personal data for as long as necessary to provide our services and fulfill the purposes described in this policy. We implement reasonable security measures to protect your data, but no system is perfectly secure.
              </p>
            </section>

            <section id="contact" className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="text-xl font-bold text-[#232946]">10. Contact</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                If you have questions or requests regarding your personal data, contact us via the{' '}
                <Link href="/contact" className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800">
                  Contact page
                </Link>{' '}
                or email{' '}
                <a href="mailto:privacy@ahmadblogs.com" className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800">
                  privacy@ahmadblogs.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
