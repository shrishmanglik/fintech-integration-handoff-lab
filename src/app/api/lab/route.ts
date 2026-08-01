import { NextResponse } from "next/server";

import { LabCommandSchema } from "@/domain/schemas";
import { handleLabCommand, publicLabMetadata } from "@/services/lab-service";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(publicLabMetadata, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const parsed = LabCommandSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { decision: "BLOCKED_INVALID_COMMAND", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(handleLabCommand(parsed.data), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        decision: "BLOCKED_UNKNOWN_FIXTURE",
        message: error instanceof Error ? error.message : "Unknown lab error",
      },
      { status: 404 },
    );
  }
}
