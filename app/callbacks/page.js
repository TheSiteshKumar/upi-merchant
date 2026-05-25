"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function CallbacksPage() {
  const [callbacks, setCallbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadCallbacks() {
    const response = await fetch("/api/callbacks");
    const data = await response.json();
    setCallbacks(data.callbacks ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadCallbacks();
    const interval = setInterval(loadCallbacks, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Callback log</h1>
        <Link href="/" className="text-sm underline">
          ← Back to checkout
        </Link>
      </div>

      <p className="text-sm text-zinc-600">
        Pay-in callbacks from upi-as-gateway are stored when POST hits{" "}
        <code className="rounded bg-zinc-100 px-1 font-mono">/api/callback</code>. Set this
        URL in Merchant → Developer Section → Webhooks &amp; Callbacks.
      </p>

      {loading && <p className="text-sm text-zinc-500">Loading…</p>}

      {!loading && callbacks.length === 0 && (
        <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-sm text-zinc-500">
          No callbacks received yet.
        </p>
      )}

      <ul className="space-y-4">
        {callbacks.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-zinc-200 bg-white p-4">
            <p className="mb-2 text-xs text-zinc-500">{entry.receivedAt}</p>
            <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">
              {JSON.stringify(entry.payload, null, 2)}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  );
}
