const GATEWAY_API_URL = process.env.GATEWAY_API_URL?.replace(/\/$/, "");
const GATEWAY_API_KEY = process.env.GATEWAY_API_KEY;
const GATEWAY_ACCOUNT_ID = process.env.GATEWAY_ACCOUNT_ID;
const GATEWAY_MERCHANT_ID = process.env.GATEWAY_MERCHANT_ID;

export class GatewayError extends Error {
  constructor(message, status = 422, details = null) {
    super(message);
    this.name = "GatewayError";
    this.status = status;
    this.details = details;
  }
}

export function getGatewayConfig() {
  return {
    apiUrl: GATEWAY_API_URL ?? "",
    accountId: GATEWAY_ACCOUNT_ID ?? "",
    merchantId: GATEWAY_MERCHANT_ID ?? "",
    configured: Boolean(
      GATEWAY_API_URL && GATEWAY_API_KEY && GATEWAY_ACCOUNT_ID && GATEWAY_MERCHANT_ID,
    ),
  };
}

export function getAppBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

async function gatewayFetch(path, options = {}) {
  if (!GATEWAY_API_URL || !GATEWAY_API_KEY) {
    throw new GatewayError(
      "Gateway API is not configured. Set GATEWAY_API_URL and GATEWAY_API_KEY in .env",
      500,
    );
  }

  const url = `${GATEWAY_API_URL}${path}`;
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GATEWAY_API_KEY}`,
        ...options.headers,
      },
    });
  } catch (error) {
    const code = error?.cause?.code ?? "";
    if (code === "ECONNREFUSED" || error.message?.includes("fetch failed")) {
      throw new GatewayError(
        `Cannot reach gateway at ${GATEWAY_API_URL}. Start upi-as-gateway: php artisan serve --port=8000`,
        503,
      );
    }
    throw new GatewayError(error.message ?? "Network error calling gateway", 503);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    let message = data.message;
    if (!message && data.errors) {
      message = Object.values(data.errors).flat().join(", ");
    }
    if (!message) {
      message = `Gateway request failed (${response.status})`;
    }
    throw new GatewayError(String(message), response.status, data);
  }

  return data;
}

export async function createPayment(payload) {
  return gatewayFetch("/api/v1/payment/create", {
    method: "POST",
    body: JSON.stringify({
      account: GATEWAY_ACCOUNT_ID,
      merchant_id: GATEWAY_MERCHANT_ID,
      currency: "INR",
      ...payload,
    }),
  });
}

export async function checkPaymentStatus(orderId) {
  const account = encodeURIComponent(GATEWAY_ACCOUNT_ID ?? "");
  return gatewayFetch(
    `/api/v1/payment/status/${encodeURIComponent(orderId)}?account=${account}`,
    { method: "GET" },
  );
}

export async function checkBalance() {
  return gatewayFetch("/api/v1/balance", {
    method: "POST",
    body: JSON.stringify({
      account: GATEWAY_ACCOUNT_ID,
      merchant_id: GATEWAY_MERCHANT_ID,
    }),
  });
}

export async function pingGateway() {
  try {
    await gatewayFetch("/api/v1/balance", {
      method: "POST",
      body: JSON.stringify({
        account: GATEWAY_ACCOUNT_ID,
        merchant_id: GATEWAY_MERCHANT_ID,
      }),
    });
    return { ok: true, url: GATEWAY_API_URL };
  } catch (error) {
    return {
      ok: false,
      url: GATEWAY_API_URL,
      message: error.message ?? "Gateway unreachable",
      status: error.status ?? 503,
    };
  }
}
