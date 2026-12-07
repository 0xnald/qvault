import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

const signup = z
  .object({
    email: z
      .email()
      .max(254)
      .transform((value) => value.trim().toLowerCase()),
    interest: z.enum(["deposit", "withdraw"]),
  })
  .strict();

const headers = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  let requestOrigin: URL;
  try {
    requestOrigin = new URL(request.headers.get("origin") ?? "");
  } catch {
    return NextResponse.json(
      { error: "Invalid origin" },
      { status: 403, headers },
    );
  }
  if (requestOrigin.host !== request.headers.get("host")) {
    return NextResponse.json(
      { error: "Invalid origin" },
      { status: 403, headers },
    );
  }

  let data: z.infer<typeof signup>;
  try {
    const text = await request.text();
    if (text.length > 1024) throw new Error("Oversized request");
    data = signup.parse(JSON.parse(text));
  } catch {
    return NextResponse.json(
      { error: "Invalid signup" },
      { status: 400, headers },
    );
  }

  const inbox = process.env.WAITLIST_EMAIL_USER;
  const appPassword = process.env.WAITLIST_GMAIL_APP_PASSWORD;
  if (!inbox || !z.email().safeParse(inbox).success || !appPassword) {
    return NextResponse.json(
      { error: "Waitlist is unavailable" },
      { status: 503, headers },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: inbox, pass: appPassword },
      connectionTimeout: 8000,
      socketTimeout: 8000,
    });
    const sent = await transporter.sendMail({
      from: inbox,
      to: inbox,
      subject: `QVault ${data.interest} waitlist signup`,
      text: `Email: ${data.email}\nInterest: ${data.interest}\n`,
    });
    if (!sent.accepted.includes(inbox)) throw new Error("Message not accepted");
    return NextResponse.json({ joined: true }, { headers });
  } catch {
    return NextResponse.json(
      { error: "Waitlist is unavailable" },
      { status: 503, headers },
    );
  }
}
