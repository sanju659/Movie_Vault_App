import { after, NextRequest, NextResponse } from "next/server";
import { assertSameOrigin, readJson } from "@/server/auth/origin";
import { resetPasswordSchema } from "@/server/validation/auth";
import { handle } from "@/server/errors";
import { clientIp, enforceRateLimit } from "@/server/services/rateLimit";
import { resetPassword } from "@/server/services/passwordReset";
import { sendPasswordChangedEmail } from "@/server/services/mail";

export function POST(req: NextRequest) {
  return handle(async () => {
    assertSameOrigin(req);
    await enforceRateLimit(`reset:ip:${clientIp(req)}`, 10, 900); // 10 attempts per 15 minutes

    const { token, newPassword } = resetPasswordSchema.parse(
      await readJson(req),
    );
    const user = await resetPassword(token, newPassword);

    // Best effort: a failed notification email must not undo a successful reset
    after(async () => {
      try {
        await sendPasswordChangedEmail(user.email, user.displayName);
      } catch (err) {
        console.error("Password-changed email failed:", err);
      }
    });

    // No automatic sign-in: the user logs in with the new password
    return NextResponse.json({ ok: true });
  });
}
