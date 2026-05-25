import Link from "next/link";
import CheckoutForm from "@/app/components/CheckoutForm";
import { getGatewayConfig, getAppBaseUrl } from "@/lib/gateway";

export default function Home() {
  const config = getGatewayConfig();
  const appUrl = getAppBaseUrl();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">
          Test merchant site
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Gateway Check</h1>
        <p className="max-w-2xl text-zinc-600">
          Integrates with <strong>upi-as-gateway</strong> using{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm">
            POST /api/v1/payment/create
          </code>{" "}
          from the merchant Developer Section. Callbacks hit{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-sm">
            {appUrl}/api/callback
          </code>
          .
        </p>
      </header>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-medium">Create test payment</h2>
        <CheckoutForm configured={config.configured} />
      </section>

      <section className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 p-4">
          <h3 className="mb-2 font-medium">Merchant setup</h3>
          <ol className="list-decimal space-y-1 pl-5 text-zinc-600">
            <li>Log in to upi-as-gateway as merchant</li>
            <li>Open Developer Section → API Keys</li>
            <li>Set Callback URL to <code className="font-mono">{appUrl}/api/callback</code></li>
            <li>Copy Account Id, Merchant ID, API Key into <code className="font-mono">.env.local</code></li>
          </ol>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4">
          <h3 className="mb-2 font-medium">Endpoints used</h3>
          <ul className="space-y-1 font-mono text-xs text-zinc-600">
            <li>POST /api/v1/payment/create</li>
            <li>GET /api/v1/payment/status/{"{order_id}"}</li>
            <li>POST /api/v1/balance</li>
          </ul>
          <Link href="/callbacks" className="mt-3 inline-block text-zinc-900 underline">
            Callback log →
          </Link>
        </div>
      </section>
    </div>
  );
}
