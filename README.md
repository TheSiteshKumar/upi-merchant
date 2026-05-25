# Gateway Check (test merchant site)

Next.js app that acts as a **sample merchant website** for testing [upi-as-gateway](../upi-as-gateway) pay-in integration. It follows the API documented in **Merchant → Developer Section**.

## Quick start

### 1. Run upi-as-gateway

```bash
cd ../upi-as-gateway
php artisan serve
# Default: http://127.0.0.1:8000
```

Ensure your merchant account is **approved**, **active**, and has pay-in limits configured.

### 2. Configure merchant (Developer Section)

In the gateway merchant dashboard:

1. **Developer Section → API Keys** — copy Account Id, Merchant ID, API Key
2. **Developer Section → Webhooks & Callbacks** — set Callback URL to:
   ```
   http://localhost:3000/api/callback
   ```
   (Use your public URL if testing with ngrok.)

### 3. Configure this app

```bash
cp env.local.example .env.local
# Edit .env.local with your API keys and gateway URL
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Test flow

1. Fill the checkout form → calls `POST /api/v1/payment/create` on upi-as-gateway
2. You are redirected to hosted checkout at `/pay/{order_id}` on the gateway
3. Complete UPI payment and submit 12-digit UTR on the gateway page
4. Gateway POSTs pay-in callback to `/api/callback` on this app
5. You are redirected to `/success` — page polls `GET /api/v1/payment/status/{order_id}`

View received callbacks at [http://localhost:3000/callbacks](http://localhost:3000/callbacks).

## API mapping

| This app route | upi-as-gateway API |
|----------------|-------------------|
| `POST /api/payment/create` | `POST /api/v1/payment/create` |
| `GET /api/payment/status/[orderId]` | `GET /api/v1/payment/status/{order_id}` |
| `GET /api/balance` | `POST /api/v1/balance` |
| `POST /api/callback` | Receives gateway pay-in callback JSON |

## Environment variables

| Variable | Source |
|----------|--------|
| `GATEWAY_API_URL` | Laravel app URL (e.g. `http://127.0.0.1:8000`) |
| `GATEWAY_API_KEY` | Developer Section → API Keys |
| `GATEWAY_ACCOUNT_ID` | Developer Section → Account Id (`account` field) |
| `GATEWAY_MERCHANT_ID` | Developer Section → Merchant ID (`merchant_id` field) |
| `NEXT_PUBLIC_APP_URL` | This app URL for `callback_url` / `redirect_url` |

## Local callback testing with ngrok

If the gateway cannot reach `localhost`, expose this app:

```bash
ngrok http 3000
```

Set `NEXT_PUBLIC_APP_URL` and the merchant Callback URL to the ngrok HTTPS URL.
