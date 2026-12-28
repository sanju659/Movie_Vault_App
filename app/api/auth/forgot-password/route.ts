import { after, NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/server/env";
import { assertSameOrigin, readJson } from "@/server/auth/origin";
import { forgotPasswordSchema } from "@/server/validation/auth";
import { AppError, handle } from "@/server/errors";
import { clientIp, enforceRateLimit } from "@/server/services/rateLimit";
import { requestPasswordReset } from "@/server/services/passwordReset";

// Same answer whether or not the account exists
const generic = () =>
  NextResponse.json({
    ok: true,
    message: `If an account exists for that email, we've sent a reset link. It expires in ${getEnv().PASSWORD_RESET_TTL_MINUTES} minutes.`,
  });

export function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);

    // Broad cap per IP, before doing any work
    await enforceRateLimit(`forgot:ip:${clientIp(req)}`, 10, 3600);

    const { email } = forgotPasswordSchema.parse(await readJson(req)); // trimmed and lowercased

    // Per-address cap, so nobody can flood one person's inbox.
    // Over the limit we silently skip the email and still answer "ok", so this
    // can't be used to probe which addresses are registered.
    try {
      await enforceRateLimit(`forgot:email:${email}`, 3, 3600);
    } catch (err) {
      if (err instanceof AppError && err.status === 429) return generic();
      throw err;
    }

    // Lookup, token, and email all happen after the response is sent, so the
    // response time is identical for registered and unregistered emails.
    after(async () => {
      try {
        await requestPasswordReset(email);
      } catch (err) {
        console.error("Password reset request failed:", err);
      }
    });

    return generic();
  });
}
