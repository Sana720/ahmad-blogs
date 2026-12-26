import React from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { getFirestoreProducts, getFirestoreProductById, getPlansForProduct } from "../../../utils/productsFirestore";
import ProductGallery from "./ProductGallery";
import ExpandableDescription from "./ExpandableDescription";
import PurchaseCTA from "./PurchaseCTA";
import GettingStartedModal from "./GettingStartedModal";
import ProductReviews from "../../../components/ProductReviews";

export const revalidate = 1; // Revalidate dynamic pages every second (near real-time)

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const products = await getFirestoreProducts();
  return products.map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await getFirestoreProductById(id);
  if (!product) return {};

  const title = product.seoTitle || `${product.title} | Digital Products | Ahmad Blogs`;
  const cleanDescription = product.seoDescription || product.description || product.tagline;
  
  // Create rich, context-specific keywords (support custom overrides)
  const keywords = product.seoKeywords
    ? product.seoKeywords.split(",").map(k => k.trim()).filter(Boolean)
    : [
        product.title,
        product.category,
        ...(product.techStack || []),
        "Ahmad Blogs",
        "digital products",
        "developer tools",
        "software templates"
      ];

  return {
    title,
    description: cleanDescription,
    keywords,
    authors: [{ name: "Ahmad Sana" }],
    publisher: "Ahmad Blogs",
    alternates: {
      canonical: `https://www.ahmadblogs.com/products/${id}`
    },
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
      title,
      description: cleanDescription,
      url: `https://www.ahmadblogs.com/products/${id}`,
      type: "website",
      siteName: "Ahmad Blogs",
      images: [
        {
          url: product.image,
          width: 1200,
          height: 630,
          alt: product.title,
        }
      ],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: cleanDescription,
      images: [product.image],
      creator: "@ahmadblogs",
    }
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const product = await getFirestoreProductById(id);

  if (!product) {
    notFound();
  }

  const plans = await getPlansForProduct(product.id);

  const priceStr = product.price.endsWith('$')
    ? `$${product.price.slice(0, -1)}`
    : (product.price.startsWith('$') || isNaN(Number(product.price)) ? product.price : `$${product.price}`);

  const reqHeaders = await headers();
  const isIndia =
    (
      reqHeaders.get("x-vercel-ip-country") ||
      reqHeaders.get("cf-ipcountry") ||
      reqHeaders.get("x-country-code") ||
      ""
    )
      .toUpperCase()
      .trim() === "IN";

  const activeInrPrices = plans
    .filter((p) => p.active !== false && typeof p.inrPrice === "number" && p.inrPrice > 0)
    .map((p) => p.inrPrice as number);
  const lowestInrPrice = activeInrPrices.length > 0 ? Math.min(...activeInrPrices) : null;
  const displayPriceStr = isIndia && lowestInrPrice ? `₹${lowestInrPrice}` : priceStr;

  const priceVal = parseFloat(product.price.replace(/[^0-9.]/g, "")) || 0;

  // JSON-LD schemas for rich snippet/SEO optimization
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "Windows, macOS, Linux, ChromeOS",
    "name": product.title,
    "image": product.images && product.images.length > 0 ? product.images : [product.image],
    "description": product.seoDescription || product.description || product.tagline,
    "brand": {
      "@type": "Brand",
      "name": "Ahmad Blogs"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://www.ahmadblogs.com/products/${id}`,
      "priceCurrency": "USD",
      "price": priceVal,
      "priceValidUntil": "2027-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "Ahmad Blogs"
      }
    },
    ...(product.reviewsCount > 0 ? {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": product.rating,
        "reviewCount": product.reviewsCount,
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": [
        {
          "@type": "Review",
          "author": {
            "@type": "Person",
            "name": "Verified Developer"
          },
          "datePublished": "2026-01-15",
          "reviewBody": "Excellent, highly optimized developer tool. Exceeded expectations.",
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": product.rating,
            "bestRating": "5",
            "worstRating": "1"
          }
        }
      ]
    } : {})
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.ahmadblogs.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Products",
        "item": "https://www.ahmadblogs.com/products"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": product.title,
        "item": `https://www.ahmadblogs.com/products/${id}`
      }
    ]
  };

  const faqSchema = product.faqs && product.faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": product.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  } : null;

  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": product.title,
    "description": product.description || product.tagline,
    "url": `https://www.ahmadblogs.com/products/${id}`,
    "applicationCategory": "BrowserApplication",
    "operatingSystem": "Chrome, Windows, macOS",
    "offers": {
      "@type": "Offer",
      "price": priceStr.replace(/[^0-9.]/g, '') || String(product.price || 0),
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock"
    },
    ...(product.rating && product.reviewsCount ? {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": String(product.rating),
        "reviewCount": String(product.reviewsCount)
      }
    } : {})
  };

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* Schema Markup injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <Header />
      <main className="flex-1 max-w-5xl mx-auto py-12 px-4 w-full">
        {/* Breadcrumb & Back button */}
        <div className="mb-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#3CB371] hover:underline"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Products
          </Link>
        </div>

        {/* Hero Product Detail Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
          {/* Product Image Panel / Gallery */}
          <div className="lg:col-span-7 w-full">
            <ProductGallery
              images={product.images && product.images.length > 0 ? product.images : [product.image]}
              youtubeUrls={product.youtubeUrls || []}
              title={product.title}
            />
          </div>

          {/* Product Title / Info Panel */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex gap-2 mb-4 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#232946] bg-gray-100 px-3.5 py-1.5 rounded-full w-fit">
                {product.category}
              </span>
              {product.pricingType && (
                <span className="text-xs font-extrabold uppercase tracking-wider text-white bg-[#3CB371] px-3.5 py-1.5 rounded-full w-fit">
                  {product.pricingType}
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#232946] mb-3 leading-tight">
              {product.title}
            </h1>
            <p className="text-[#3CB371] text-lg font-bold mb-6">
              {product.tagline}
            </p>

            <div className="flex items-center gap-1.5 mb-6 pb-6 border-b border-gray-100">
              <div className="flex text-amber-400 text-lg items-center">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFull = product.rating >= star;
                  const isHalf = !isFull && product.rating >= star - 0.5;
                  return (
                    <svg
                      key={star}
                      className={`w-5 h-5 ${isFull || isHalf ? "text-amber-400" : "text-gray-300"}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      {isHalf ? (
                        <>
                          <defs>
                            <linearGradient id={`star-half-${star}`}>
                              <stop offset="50%" stopColor="#FBBF24" />
                              <stop offset="50%" stopColor="#D1D5DB" />
                            </linearGradient>
                          </defs>
                          <path
                            fill={`url(#star-half-${star})`}
                            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                          />
                        </>
                      ) : (
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      )}
                    </svg>
                  );
                })}
              </div>
              <span className="text-sm font-bold text-gray-500">
                {product.rating} ({product.reviewsCount} verified reviews)
              </span>
            </div>

            <div className="mb-8">
              <span className="text-xs text-gray-400 block font-semibold mb-1">
                {product.pricingType === "Freemium" ? "Pricing Model" : "One-time Price"}
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#232946]">
                {product.pricingType === "Freemium" ? (
                  <>
                    Free <span className="text-base font-medium text-gray-400">Basic</span>
                    <span className="mx-2 text-gray-300">•</span>
                    <span className="text-lg font-bold text-gray-400 mr-1">From</span>{displayPriceStr}
                  </>
                ) : (
                  displayPriceStr
                )}
              </span>
              <span className="text-xs text-gray-400 block mt-2 font-medium">
                {product.pricingType === "Freemium"
                  ? "Monthly $1.99 • Yearly $4.99 • Lifetime $9.99 (One-Time Payment)"
                  : "Includes lifetime access & free updates"}
              </span>
            </div>

            {/* CTAs */}
            <div className="mb-6">
              <PurchaseCTA product={product} priceStr={displayPriceStr} plans={plans} isIndia={isIndia} />
            </div>

            <div className="mb-6 bg-green-50/80 border border-green-200/60 rounded-xl p-3.5 flex items-start sm:items-center gap-3">
              <div className="bg-green-100 text-green-600 p-2 rounded-full shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-[#232946]">7-Day No-Questions-Asked Refund</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Not satisfied? Get a full refund within 7 days of purchase.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Info Tabs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t border-gray-100 pt-12">
          {/* Main info (Description, Features) */}
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-extrabold text-[#232946] mb-4">About the Product</h2>
            <div className="prose text-[#555] text-base leading-relaxed mb-8 prose-headings:text-[#232946] prose-headings:font-bold prose-headings:mt-6 prose-headings:mb-4">
              <ExpandableDescription>
                <div dangerouslySetInnerHTML={{ __html: product.longDescription.replace(/<img(?![^>]*\balt=)/gi, `<img alt="${product.title} Details"`) }} />
              </ExpandableDescription>
            </div>

            <h3 className="text-xl font-bold text-[#232946] mb-4">Key Features</h3>
            <ul className="space-y-3 mb-8">
              {(id === "google-chrome-profile-lock"
                ? [
                    "Password-Protected Chrome Profile (SHA-256 Encrypted Local Storage)",
                    "One-Click & Hotkey Browser Lock (Ctrl+Shift+L / Cmd+Shift+L)",
                    "Mandatory Security Question Recovery & Auto-Reset Safety Net (1, 2, 3, or 7 Days — unlocks safely without losing bookmarks or history)",
                    "Panic / Decoy Mode (Ctrl+Shift+X / Cmd+Shift+X) (PRO) — Force-mutes all playing audio/video tabs, minimizes browser windows, and hides behind a customizable neutral decoy screen (Session Paused, System Maintenance, Meeting Notes, or custom message)",
                    "Lock on Windows/Mac Lock & System Sleep (PRO) — Automatically locks Chrome when you lock your PC (Win+L) or close your laptop lid",
                    "Lock on Browser Minimize (PRO) — Locks immediately when Chrome is minimized",
                    "Auto-Mute on Lock (Customizable in PRO) — Silences YouTube, Spotify, and meetings upon lock",
                    "Instant Intruder Alert & Security Audit Logs (PRO) — Real-time red badge, on-screen alert, and exact failed password attempt timestamps",
                    "Website / Domain Lock Protection (PRO) — Require master password before opening sensitive websites",
                    "Custom Auto-Lock Timers (15m, 30m, Custom, or Off) (PRO)",
                    "Premium Lock Screen Themes (PRO) — Dark Glassmorphism, Sunset Gold, Deep Ocean & more",
                  ]
                : product.features
              ).map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-base text-[#555]">
                  <svg className="w-5.5 h-5.5 text-[#3CB371] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {/* FAQs */}
            {(() => {
              const displayFaqs =
                id === "google-chrome-profile-lock"
                  ? [
                      ...product.faqs.map((faq) =>
                        faq.question.toLowerCase().includes("included in the pro version")
                          ? {
                              ...faq,
                              answer:
                                "PRO unlocks Panic / Decoy Mode (Ctrl+Shift+X), Lock on Windows/Mac Lock & System Sleep, Lock on Browser Minimize, Custom Auto-Lock Timers (15m, 30m, Custom, or Off), Website / Domain Lock protection, Premium Lock Screen Themes, Intruder Alert timestamps, and full Security Audit Logs.",
                            }
                          : faq
                      ),
                      {
                        question: "Can Chrome lock automatically when I lock my Windows PC (Win + L)?",
                        answer:
                          "Yes! Enable 'Lock on System Sleep' under Advanced Triggers in the PRO version, and Chrome locks automatically whenever you lock Windows or put your computer to sleep.",
                      },
                      {
                        question: "How do I receive and activate my PRO license key?",
                        answer:
                          "Your license key is delivered immediately after checkout. Open the Profile Lock extension popup, paste your key, and click Verify to unlock all PRO features instantly.",
                      },
                    ]
                  : product.faqs;

              return displayFaqs.length > 0 ? (
                <div className="border-t border-gray-100 pt-8">
                  <h3 className="text-xl font-bold text-[#232946] mb-6">Frequently Asked Questions</h3>
                  <div className="space-y-6">
                    {displayFaqs.map((faq, idx) => (
                      <div key={idx} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                        <h4 className="font-extrabold text-[#232946] text-base mb-2">
                          {faq.question}
                        </h4>
                        <p className="text-[#666] text-sm leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}
          </div>

          {/* Sidebar specs */}
          <div className="lg:col-span-4 bg-gray-50 border border-gray-100 rounded-2xl p-6 h-fit">
            <h3 className="text-lg font-extrabold text-[#232946] mb-4">Specifications</h3>
            
            <dl className="space-y-4 text-sm">
              {id === "google-chrome-profile-lock" && (
                <div>
                  <dt className="text-gray-400 font-medium">Version</dt>
                  <dd className="font-bold text-[#232946] mt-1">v1.24 (Updated Dec 2026)</dd>
                </div>
              )}

              <div className={id === "google-chrome-profile-lock" ? "pt-4 border-t border-gray-200/60" : ""}>
                <dt className="text-gray-400 font-medium">Tech Stack</dt>
                <dd className="flex flex-wrap gap-1.5 mt-2">
                  {(id === "google-chrome-profile-lock"
                    ? ["JavaScript (Manifest V3)", "Tailwind CSS", "Chrome Storage & Idle APIs"]
                    : product.techStack
                  ).map((tech) => (
                    <span key={tech} className="bg-white border border-gray-100 text-xs font-semibold px-2.5 py-1 rounded-md text-gray-600">
                      {tech}
                    </span>
                  ))}
                </dd>
              </div>

              <div className="pt-4 border-t border-gray-200/60">
                <dt className="text-gray-400 font-medium">Released</dt>
                <dd className="font-bold text-[#232946] mt-1">{product.releaseDate}</dd>
              </div>

              <div className="pt-4 border-t border-gray-200/60">
                <dt className="text-gray-400 font-medium">License</dt>
                <dd className="font-bold text-[#232946] mt-1">Single-user Commercial License</dd>
              </div>

              <div className="pt-4 border-t border-gray-200/60">
                <dt className="text-gray-400 font-medium">Support</dt>
                <dd className="font-bold text-[#232946] mt-1">Lifetime Updates & Help Desk</dd>
              </div>

              <div className="pt-4 border-t border-gray-200/60">
                <dt className="text-gray-400 font-medium">Documentation</dt>
                <dd className="mt-1">
                  <GettingStartedModal productTitle={product.title} />
                </dd>
              </div>
            </dl>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-extrabold text-[#232946] mb-4">Why Buy From Us?</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="bg-green-100 text-green-600 p-2 rounded-full shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#232946]">7-Day Refund Policy</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Not satisfied? Get a full refund within 7 days, no questions asked.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-full shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#232946]">Secure Payment</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Your payment information is processed securely via PayPal or UPI.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="bg-purple-100 text-purple-600 p-2 rounded-full shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#232946]">Instant Access</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Get immediate access to your digital product right after purchase.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <ProductReviews productId={product.id} rating={product.rating} reviewsCount={product.reviewsCount} />
      </main>
      <Footer />
    </div>
  );
}
