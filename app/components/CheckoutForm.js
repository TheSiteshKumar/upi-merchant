"use client";

import { useState } from "react";
import Link from "next/link";

export default function CheckoutForm({ configured }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    amount: "1.00",
    order_id: `INV-${Date.now()}`,
    cust_name: "Test User",
    cust_email: "test@example.com",
    cust_phone: "9999999999",
  });

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok || !data.payment_url) {
        throw new Error(data.message ?? "Failed to create payment");
      }

      window.location.href = data.payment_url;
    } catch (err) {
      setError(err.message ?? "Something went wrong");
      setForm((prev) => ({ ...prev, order_id: `INV-${Date.now()}` }));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!configured && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Copy <code className="font-mono">env.local.example</code> to{" "}
          <code className="font-mono">.env.local</code> and paste credentials from{" "}
          <strong>Merchant → Developer Section → API Keys</strong>.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Amount (INR)</span>
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(e) => updateField("amount", e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Order ID</span>
          <input
            required
            type="text"
            value={form.order_id}
            onChange={(e) => updateField("order_id", e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Customer name</span>
          <input
            required
            type="text"
            value={form.cust_name}
            onChange={(e) => updateField("cust_name", e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Customer email</span>
          <input
            required
            type="email"
            value={form.cust_email}
            onChange={(e) => updateField("cust_email", e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Customer phone (10 digits)</span>
          <input
            required
            type="tel"
            pattern="[0-9]{10}"
            value={form.cust_phone}
            onChange={(e) => updateField("cust_phone", e.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2"
          />
        </label>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading || !configured}
          className="rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Creating payment…" : "Pay with UPI Gateway"}
        </button>
        <Link
          href="/callbacks"
          className="rounded-full border border-zinc-300 px-6 py-2.5 text-sm font-medium"
        >
          View callbacks
        </Link>
      </div>
    </form>
  );
}
