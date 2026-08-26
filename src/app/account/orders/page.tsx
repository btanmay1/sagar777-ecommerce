import type { Metadata } from "next";
import { ComingSoonPanel } from "@/components/account/coming-soon-panel";

export const metadata: Metadata = { title: "My Orders" };

export default function OrdersPage() {
  return (
    <ComingSoonPanel
      title="My Orders"
      description="Once checkout is live, every order you request will show here with its full status — requested, owner approval, payment, confirmation, packed, shipped, delivered — and you'll be able to submit payment proof and track shipments from this page."
    />
  );
}
