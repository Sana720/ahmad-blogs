"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import PayPalCheckoutButton from "@/components/PayPalCheckoutButton";
import CashfreeCheckoutButton from "@/components/CashfreeCheckoutButton";
import ExitIntentPopup from "@/components/ExitIntentPopup";
import { trackEvent } from "@/utils/analytics";

interface CheckoutFormProps {
  planId: string;
  planName: string;
  planPrice: number;
  inrPrice?: number;
  currency: string;
  isIndia?: boolean;
}

interface AppliedCoupon {
  code: string;
  discountPercentage: number;
  description?: string;
  discountAmount: number;
  finalPrice: number;
}

export default function CheckoutForm({ planId, planName, planPrice, inrPrice, currency, isIndia = false }: CheckoutFormProps) {
  const searchParams = useSearchParams();
  const initialCoupon = searchParams?.get('coupon') || "";

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [couponInput, setCouponInput] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isReadyForPayment, setIsReadyForPayment] = useState(false);

  // Validate coupon against API
  const validateAndApplyCoupon = useCallback(async (codeToTest: string) => {
    const cleanCode = codeToTest.trim().toUpperCase();
    if (!cleanCode) {
      setCouponError("Please enter a coupon code.");
      setAppliedCoupon(null);
      return;
    }

    setIsValidatingCoupon(true);
    setCouponError(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, planPrice }),
      });

      const data = await res.json();

      if (!res.ok || !data.valid) {
        setCouponError(data.error || "Invalid coupon code.");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({
          code: data.code,
          discountPercentage: data.discountPercentage,
          description: data.description,
          discountAmount: data.discountAmount,
          finalPrice: data.finalPrice,
        });
        setCouponError(null);
      }
    } catch (err: any) {
      setCouponError("Unable to validate coupon. Please try again.");
      setAppliedCoupon(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  }, [planPrice]);

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  // Auto-validate if coupon is provided via URL query params
  useEffect(() => {
    const couponFromUrl = searchParams?.get('coupon');
    if (couponFromUrl && !appliedCoupon) {
      setCouponInput(couponFromUrl);
      validateAndApplyCoupon(couponFromUrl);
    }
  }, [searchParams, appliedCoupon, validateAndApplyCoupon]);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }
    if (isIndia) {
      const cleanPhone = phone.replace(/\D/g, "").slice(-10);
      if (cleanPhone.length !== 10) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
    }
    trackEvent("begin_checkout", {
      plan_id: planId,
      plan_name: planName,
      price: planPrice,
      currency: currency,
    });
    setIsReadyForPayment(true);
  };

  const finalDue = appliedCoupon
    ? appliedCoupon.finalPrice.toFixed(2)
    : planPrice.toFixed(2);

  if (isReadyForPayment) {
    return (
      <div className="space-y-4">
        <ExitIntentPopup />
        <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">License Delivery</p>
              <p className="font-bold text-gray-900 text-sm break-all">{email}</p>
            </div>
            <button 
              type="button"
              onClick={() => setIsReadyForPayment(false)}
              className="text-xs text-[#3CB371] hover:text-[#2e8b57] font-bold underline shrink-0 cursor-pointer"
            >
              Edit
            </button>
          </div>

          <p className="text-[11px] text-amber-800 mt-2 flex items-start gap-1.5 font-medium leading-snug bg-amber-50/80 p-2 rounded-lg border border-amber-200/50">
            <svg className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            License verifies on this Chrome profile email.
          </p>

          <div className="mt-2.5 pt-2 border-t border-slate-200/80 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">Plan Price:</span>
              <span className={appliedCoupon ? "line-through text-gray-400" : "font-bold text-gray-800"}>
                {isIndia && inrPrice
                  ? `₹${inrPrice}`
                  : `${currency === "USD" ? "$" : ""}${planPrice.toFixed(2)}`}
              </span>
            </div>

            {appliedCoupon && (
              <div className="flex justify-between items-center text-xs text-[#3CB371] font-semibold">
                <span>Coupon ({appliedCoupon.code} -{appliedCoupon.discountPercentage}%):</span>
                <span>
                  {isIndia && inrPrice
                    ? `-₹${Math.round(inrPrice * (appliedCoupon.discountPercentage / 100))}`
                    : `-${currency === "USD" ? "$" : ""}${appliedCoupon.discountAmount.toFixed(2)}`}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center text-sm font-extrabold pt-1.5 border-t border-slate-200/80">
              <span className="text-[#232946]">Final Amount:</span>
              <span className="text-[#3CB371] text-base">
                {isIndia && inrPrice
                  ? `₹${appliedCoupon ? Math.max(1, Math.round(inrPrice * (1 - appliedCoupon.discountPercentage / 100))) : inrPrice}`
                  : `${currency === "USD" ? "$" : ""}${finalDue}`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="pt-1 space-y-3">
          {isIndia ? (
            <CashfreeCheckoutButton
              planId={planId}
              customerEmail={email}
              customerName={name}
              customerPhone={phone}
              discountCode={appliedCoupon ? appliedCoupon.code : undefined}
              amountInr={
                typeof inrPrice === "number" && inrPrice > 0
                  ? appliedCoupon
                    ? Math.max(1, Math.round(inrPrice * (1 - appliedCoupon.discountPercentage / 100)))
                    : inrPrice
                  : currency.toUpperCase() === "INR"
                    ? Number(finalDue)
                    : Math.round(Number(finalDue) * 85)
              }
            />
          ) : (
            <PayPalCheckoutButton 
              planId={planId} 
              customerEmail={email} 
              customerName={name}
              discountCode={appliedCoupon ? appliedCoupon.code : undefined}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <ExitIntentPopup />
      <form onSubmit={handleContinue} className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="name" className="text-xs font-bold text-gray-700">Full Name</label>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Optional</span>
          </div>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 sm:py-2.5 text-sm text-gray-900 bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl border border-gray-200 focus:border-[#3CB371] focus:ring-3 focus:ring-[#3CB371]/15 outline-none transition-all placeholder:text-gray-400 shadow-2xs"
            placeholder="John Doe"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="email" className="text-xs font-bold text-gray-700">
              Email Address <span className="text-red-500">*</span>
            </label>
            <span className="text-[10px] text-emerald-600 font-semibold">License sent here</span>
          </div>
          <input
            type="email"
            id="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2 sm:py-2.5 text-sm text-gray-900 bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl border border-gray-200 focus:border-[#3CB371] focus:ring-3 focus:ring-[#3CB371]/15 outline-none transition-all placeholder:text-gray-400 shadow-2xs"
            placeholder="your-email@gmail.com"
          />
          <div className="mt-1.5 p-2 px-2.5 bg-amber-50/70 border border-amber-200/60 rounded-lg text-[11px] text-amber-900 flex items-start gap-1.5 leading-snug">
            <svg className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <span className="font-bold text-amber-950">Important:</span> Enter the email profile where you use Chrome. The license activates on that profile only.
            </div>
          </div>
        </div>

        {isIndia && (
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="phone" className="text-xs font-bold text-gray-700">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-gray-400 font-medium">For UPI / Cashfree</span>
            </div>
            <input
              type="tel"
              id="phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 sm:py-2.5 text-sm text-gray-900 bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl border border-gray-200 focus:border-[#3CB371] focus:ring-3 focus:ring-[#3CB371]/15 outline-none transition-all placeholder:text-gray-400 shadow-2xs"
              placeholder="9876543210"
            />
          </div>
        )}

        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="discountCode" className="text-xs font-bold text-gray-700">Promo Code</label>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Optional</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              id="discountCode"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value.toUpperCase());
                if (couponError) setCouponError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  validateAndApplyCoupon(couponInput);
                }
              }}
              disabled={isValidatingCoupon || Boolean(appliedCoupon)}
              className="flex-1 px-3.5 py-2 text-sm text-gray-900 bg-gray-50/50 hover:bg-white focus:bg-white rounded-xl border border-gray-200 focus:border-[#3CB371] focus:ring-3 focus:ring-[#3CB371]/15 outline-none transition-all uppercase font-mono tracking-wider placeholder:font-sans placeholder:tracking-normal disabled:bg-gray-100 placeholder:text-gray-400 shadow-2xs"
              placeholder="e.g. PRO20"
            />
            {!appliedCoupon ? (
              <button
                type="button"
                onClick={() => validateAndApplyCoupon(couponInput)}
                disabled={isValidatingCoupon || !couponInput.trim()}
                className="px-4 py-2 bg-[#3CB371] hover:bg-[#349e63] active:scale-[0.98] disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center justify-center gap-1.5 min-w-[76px] cursor-pointer"
              >
                {isValidatingCoupon ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Apply"
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRemoveCoupon}
                className="px-3 py-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600 font-bold text-xs rounded-xl transition-colors shrink-0 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>

          {/* Error Message */}
          {couponError && (
            <p className="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1 animate-in fade-in duration-200">
              <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {couponError}
            </p>
          )}

          {/* Single Unified Coupon Applied Badge */}
          {appliedCoupon && (
            <div className="mt-2 p-2.5 px-3 bg-emerald-50 border border-emerald-200/90 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-200 shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold">✓</span>
                <span className="font-mono font-bold uppercase text-emerald-900 tracking-wide">{appliedCoupon.code}</span>
                <span className="text-[10px] font-bold uppercase bg-emerald-200/80 text-emerald-800 px-1.5 py-0.5 rounded">
                  -{appliedCoupon.discountPercentage}% OFF
                </span>
              </div>
              <div className="text-right flex items-baseline gap-1.5">
                <span className="text-gray-400 line-through text-[11px]">
                  {currency === "USD" ? "$" : ""}{planPrice.toFixed(2)}
                </span>
                <span className="font-black text-emerald-700 text-sm">
                  {currency === "USD" ? "$" : ""}{appliedCoupon.finalPrice.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 sm:py-3.5 px-4 bg-[#232946] hover:bg-[#1b2038] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <svg className="w-4 h-4 text-[#3CB371]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Continue to Payment
        </button>
      </form>
    </>
  );
}
