"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ensurePaddleLive } from "./PaddleLiveBridge";
import { recordCheckoutIntent } from "@/components/analytics/ActivityTracker";

type CheckoutButtonProps = {
  children?: React.ReactNode;
};

export function CheckoutButton({
  children = "Full Access",
}: CheckoutButtonProps) {
  const pending = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailVerificationRequired, setEmailVerificationRequired] =
    useState(false);

  async function handleCheckout() {
    if (pending.current) return;
    pending.current = true;
    recordCheckoutIntent();
    setIsLoading(true);
    setError(null);
    setEmailVerificationRequired(false);

    try {
      if (process.env.NEXT_PUBLIC_PADDLE_LIVE_CHECKOUT_ENABLED === "enabled") {
        const paddle = await ensurePaddleLive();
        const response = await fetch("/api/paddle/live/checkout-authorization", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.error ?? "Could not authorize Paddle checkout.");
          return;
        }
        if (!data.paymentEnabled || data.mode !== "LIVE_CHECKOUT_READY" ||
            typeof data.transactionId !== "string" || !/^txn_[a-z0-9]{26}$/.test(data.transactionId)) {
          setError("Paddle Live checkout is not enabled.");
          return;
        }
        paddle.Checkout.open({ transactionId: data.transactionId });
        return;
      }
      const response = await fetch("/api/lemonsqueezy/create-checkout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not start Checkout.");

        if (data.emailVerificationRequired) {
          setEmailVerificationRequired(true);
        }

        return;
      }

         if (!data.url) {
        setError("Checkout URL was not returned.");
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Could not confirm checkout. Check your account status before trying again; do not start another checkout while the outcome is uncertain.");
    } finally {
      pending.current = false;
      setIsLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={isLoading}
        className="inline-flex min-h-11 max-w-full items-center justify-center rounded-lg bg-gray-950 px-6 py-3 text-center text-sm font-semibold leading-5 text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Opening Checkout..." : children}
      </button>

      {error && (
        <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>

          {emailVerificationRequired && (
            <Link
              href="/settings"
              className="mt-3 inline-block rounded-lg bg-gray-950 px-4 py-2 text-sm font-semibold text-white"
            >
              Verify email in Settings
            </Link>
          )}
        </div>
      )}
    </div>
  );
}