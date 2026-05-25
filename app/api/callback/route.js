import { NextResponse } from "next/server";
import { appendCallback } from "@/lib/callback-store";

export async function POST(request) {
  const payload = await request.json().catch(() => ({}));
  const entry = await appendCallback(payload);

  return NextResponse.json({ ok: true, id: entry.id });
}

export async function GET() {
  return NextResponse.json({
    message: "Pay-in callback endpoint. Gateway POSTs JSON here after UTR verification.",
    example: {
      status: "SUCCESS",
      order_id: "ORDER_12345",
      amount: 100,
      txn_id: "ORDER_12345",
      bank_ref: "412345678901",
      type: "credit",
      timestamp: "2026-05-20 12:00:00",
    },
  });
}
