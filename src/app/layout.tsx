import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { productCopy } from "@/lib/productCopy";
import { Footer } from "@/components/layout/Footer";
import { ActivationSurvey } from "@/components/dashboard/ActivationSurvey";
import { ActivityTracker } from "@/components/analytics/ActivityTracker";
import { SupportAppeal } from "@/components/layout/SupportAppeal";

export const metadata: Metadata = {
  title: "OrthodoxAI",
  description: productCopy.heroSubtitle,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try {
          var stored = localStorage.getItem("orthodoxai-theme");
          var mode = stored === "light" || stored === "dark" ? stored : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
          document.documentElement.setAttribute("data-theme", mode);
        } catch (_) { document.documentElement.setAttribute("data-theme", "light"); }` }} />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-950 antialiased">
  <div className="flex min-h-screen flex-col">
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Navbar />
    <SupportAppeal />
    <ActivationSurvey />
    <ActivityTracker />

    <div id="main-content" tabIndex={-1} className="flex-1">{children}</div>

    <Footer />
  </div>
</body>
    </html>
  );
}
