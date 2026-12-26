import React from "react";
import { headers } from "next/headers";
import admin from "@/utils/firebaseAdmin";
import ProductsClient from "./ProductsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Digital Products | Ahmad Blogs",
  description: "Browse high-quality chrome extensions, Next.js website templates, and CRM tools developed by Ahmad Blogs to simplify your dev workflow and business automation.",
  keywords: ["Chrome Extensions", "Notion Templates", "CRM", "Next.js Templates", "Digital Products", "Indie Hacking", "Developer Tools"],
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
  alternates: {
    canonical: "https://www.ahmadblogs.com/products"
  }
};

export default async function ProductsPage() {
  const reqHeaders = await headers();
  const country = (
    reqHeaders.get("x-vercel-ip-country") ||
    reqHeaders.get("cf-ipcountry") ||
    reqHeaders.get("x-country-code") ||
    ""
  )
    .toUpperCase()
    .trim();
  const isIndia = country === "IN";

  const lowestInrByProduct: Record<string, number> = {};
  if (isIndia) {
    try {
      const plansSnap = await admin.firestore().collection("plans").where("active", "==", true).get();
      plansSnap.forEach((doc) => {
        const data = doc.data();
        if (data.productId && typeof data.inrPrice === "number" && data.inrPrice > 0) {
          const prev = lowestInrByProduct[data.productId];
          if (prev === undefined || data.inrPrice < prev) {
            lowestInrByProduct[data.productId] = data.inrPrice;
          }
        }
      });
    } catch {
      // ignore
    }
  }

  return <ProductsClient isIndia={isIndia} lowestInrByProduct={lowestInrByProduct} />;
}
