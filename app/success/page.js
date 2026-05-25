"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";
  const redirectStatus = searchParams.get("status") ?? "";
  const amount = searchParams.get("amount") ?? "";

  const [statusData, setStatusData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    async function pollStatus() {
      try {
        const response = await fetch(`/api/payment/status/${encodeURIComponent(orderId)}`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message ?? "Status check failed");
        }
        setStatusData(data.data ?? null);
      } catch (err) {
        setError(err.message ?? "Could not verify payment");
      }
    }

    pollStatus();
    const interval = setInterval(pollStatus, 4000);
    return () => clearInterval(interval);
  }, [orderId]);

  const verified =
    statusData?.status === "successful" || statusData?.status === "completed";

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-6 py-12">
      <h1 className="text-2xl font-semibold">
        {verified ? "Payment verified" : "Payment redirect"}
      </h1>

      {!orderId && (
        <p className="text-zinc-600">No order_id in URL. Start a new payment from home.</p>
      )}

      {orderId && (
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 text-sm">
          <p>
            <span className="text-zinc-500">Order ID:</span>{" "}
            <code className="font-mono">{orderId}</code>
          </p>
          {amount && (
            <p>
              <span className="text-zinc-500">Redirect amount:</span> ₹{amount}
            </p>
          )}
          {redirectStatus && (
            <p>
              <span className="text-zinc-500">Redirect status:</span> {redirectStatus}
            </p>
          )}
          {statusData && (
            <>
              <p>
                <span className="text-zinc-500">API status:</span>{" "}
                <strong>{statusData.status}</strong>
              </p>
              {statusData.utr && (
                <p>
                  <span className="text-zinc-500">UTR:</span>{" "}
                  <code className="font-mono">{statusData.utr}</code>
                </p>
              )}
            </>
          )}
          {error && <p className="text-red-600">{error}</p>}
          {!verified && !error && (
            <p className="text-zinc-500">Polling status API every 4s…</p>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <Link href="/" className="rounded-full bg-zinc-900 px-5 py-2 text-sm text-white">
          New payment
        </Link>
        <Link href="/callbacks" className="rounded-full border border-zinc-300 px-5 py-2 text-sm">
          Callback log
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-sm text-zinc-500">Loading…</div>}>
      <SuccessContent />
    </Suspense>
  );
}
