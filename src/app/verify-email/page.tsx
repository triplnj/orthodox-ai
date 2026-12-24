"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  // Avoid repeated consumption of a one-use token when React re-runs effects.
  const attemptedToken = useRef<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (attemptedToken.current === token) return;
    attemptedToken.current = token;
    async function verifyEmail() {
      if (!token) {
        setError("This verification link is incomplete. Sign in and request a new link from Account Settings.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error ?? "Could not verify email. The link may have expired or already been used.");
          return;
        }

        setMessage(data.message ?? "Email verified successfully.");
      } catch {
        setError("Network error while verifying email.");
      } finally {
        setIsLoading(false);
      }
    }

    verifyEmail();
  }, [token]);

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Email verification
        </p>

        <h1 className="mt-3 text-3xl font-bold text-gray-950">
          Verify your email
        </h1>

        {isLoading && (
          <p role="status" className="mt-5 text-sm leading-6 text-gray-600">
            Verifying your email address...
          </p>
        )}

        {message && (
          <div role="status" className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5 text-sm leading-7 text-green-950">
            <strong>Email verified.</strong> {message} You can now sign in to OrthodoxAI.
            <Link href="/login?next=/onboarding" className="mt-4 block w-fit rounded-lg bg-gray-950 px-5 py-3 font-semibold text-white hover:bg-gray-800">Sign in and continue</Link>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm leading-7 text-gray-800">
            If your link is expired or does not work, sign in using the email and password you registered with.
            Then open Account Settings and select <strong>Resend verification email</strong>.
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/login?next=/settings" className="rounded-lg bg-gray-950 px-5 py-3 text-center font-semibold text-white hover:bg-gray-800">Sign in to resend</Link>
              <Link href="/settings" className="rounded-lg border border-gray-300 px-5 py-3 text-center font-semibold text-gray-950 hover:bg-gray-100">Account settings</Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-md px-6 py-16">
          <section className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <p role="status" className="text-sm text-gray-600">Loading verification...</p>
          </section>
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
