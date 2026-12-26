"use client";

import React, { useState } from "react";
import Script from "next/script";

declare global {
  interface Window {
    Cashfree?: (config: { mode: "sandbox" | "production" }) => {
      checkout: (options: {
        paymentSessionId: string;
        redirectTarget?: "_self" | "_blank" | "_modal";
      }) => Promise<{ error?: { message?: string } }>;
    };
  }
}

interface CashfreeCheckoutButtonProps {
  planId: string;
  customerEmail: string;
  customerName?: string;
  customerPhone?: string;
  discountCode?: string;
  amountInr: number;
}

export default function CashfreeCheckoutButton({
  planId,
  customerEmail,
  customerName,
  customerPhone,
  discountCode,
  amountInr,
}: CashfreeCheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sdkReady, setSdkReady] = useState(false);

  const handlePayWithCashfree = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/cashfree/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          customerEmail,
          customerName,
          customerPhone,
          discountCode,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.paymentSessionId) {
        throw new Error(data.error || "Failed to initialize Cashfree payment.");
      }

      if (!window.Cashfree) {
        throw new Error("Cashfree SDK is still loading. Please try again.");
      }

      const rawEnv = (process.env.NEXT_PUBLIC_CASHFREE_ENV || "TEST").toUpperCase();
      const mode =
        rawEnv === "PROD" || rawEnv === "PRODUCTION" || rawEnv === "LIVE"
          ? "production"
          : "sandbox";

      const cashfree = window.Cashfree({ mode });
      const result = await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_self",
      });

      if (result?.error) {
        throw new Error(result.error.message || "Cashfree checkout failed.");
      }
    } catch (err: any) {
      setError(err?.message || "Payment initialization failed.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Script
        src="https://sdk.cashfree.com/js/v3/cashfree.js"
        strategy="afterInteractive"
        onLoad={() => setSdkReady(true)}
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handlePayWithCashfree}
        disabled={loading}
        className="w-full py-3.5 px-4 bg-[#00C853] hover:bg-[#00b248] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Redirecting to Cashfree...
          </>
        ) : (
          <>
            Pay ₹{amountInr.toLocaleString("en-IN")} with UPI / Cards (Cashfree)
          </>
        )}
      </button>

      {!sdkReady && (
        <p className="text-[11px] text-center text-gray-400">
          Loading secure Cashfree checkout...
        </p>
      )}
    </div>
  );
}
