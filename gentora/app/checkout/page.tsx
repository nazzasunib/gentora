import type { Metadata } from "next";
import CheckoutClient from "./CheckoutClient";
export const metadata: Metadata = { title: "Checkout", description: "Checkout — cash on delivery across Bangladesh.", robots: { index: false } };
export default function CheckoutPage() { return <CheckoutClient />; }
