"use client";
import { PaymentsSection } from "@/components/revolut/PaymentsSection";

export default function RevolutPaymentsPage() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Revolut / Pagamentos</h1>
      <PaymentsSection />
    </div>
  );
}