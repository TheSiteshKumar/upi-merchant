import { NextResponse } from "next/server";
import { getGatewayConfig, pingGateway } from "@/lib/gateway";

export async function GET() {
  const config = getGatewayConfig();

  if (!config.configured) {
    return NextResponse.json({
      ok: false,
      message: "Missing GATEWAY_* env vars in .env",
    });
  }

  const result = await pingGateway();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
