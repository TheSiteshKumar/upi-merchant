import { NextResponse } from "next/server";
import { createPayment, GatewayError, getAppBaseUrl } from "@/lib/gateway";

export async function POST(request) {
  try {
    const body = await request.json();
    const amount = Number.parseFloat(body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { status: "FAILED", message: "Enter a valid amount greater than 0." },
        { status: 422 },
      );
    }

    const orderId = body.order_id?.trim() || `INV-${Date.now()}`;
    const baseUrl = getAppBaseUrl();

    const result = await createPayment({
      amount: amount.toFixed(2),
      order_id: orderId,
      cust_name: body.cust_name?.trim() || "Test User",
      cust_email: body.cust_email?.trim() || "test@example.com",
      cust_phone: body.cust_phone?.trim() || "9999999999",
      callback_url: `${baseUrl}/api/callback`,
      redirect_url: `${baseUrl}/success`,
    });

    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof GatewayError ? error.status : 422;
    return NextResponse.json(
      {
        status: "FAILED",
        message: error.message ?? "Payment creation failed",
        details: error instanceof GatewayError ? error.details : null,
      },
      { status: status >= 400 && status < 600 ? status : 422 },
    );
  }
}
