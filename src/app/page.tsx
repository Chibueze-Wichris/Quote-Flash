import type { Metadata } from "next";
import { ProductLanding } from "@/components/landing/product-landing";

export const metadata: Metadata = {
  title: "QuoteFlash Freight — Spot Freight Quoting Desk",
  description:
    "Quote spot loads in 60 seconds without risking your margin. QuoteFlash reads messy shipper emails, fills gaps only from verified customer history, locks a rule-based rate, and drafts the reply.",
};

/**
 * Public home: logged-out visitors get the product landing page.
 * Middleware redirects signed-in users to /desk.
 */
export default function Home() {
  return <ProductLanding />;
}
