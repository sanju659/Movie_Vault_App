import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { connectDb } from "@/server/db";
import { getEnv } from "@/server/env";
import { User } from "@/server/models/User";
import { hashPassword } from "@/server/auth/password";
import { AppError } from "@/server/errors";
import { getAppUrl, sendPasswordResetEmail } from "@/server/services/mail";

// The token is 32 random bytes, so a plain SHA-256 is enough (no salt or slow hash needed)
const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const CLEAR_TOKEN = {
  passwordResetTokenHash: 1,
  passwordResetExpiresAt: 1,
} as const;

/**
 * Creates a reset token and emails it. Does nothing when the email isn't registered.
 * Runs AFTER the response is sent, so the response never reveals whether the account exists.
 */
export async function requestPasswordReset(email: string) {
  await connectDb();
  const user = await User.findOne({ email }).select("_id email displayName");
  if (!user) return;

  const minutes = getEnv().PASSWORD_RESET_TTL_MINUTES;
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);

  try {
    // The token goes in the URL fragment (#), which browsers never send to servers,
    // so it stays out of server logs and Referer headers.
    const url = `${getAppUrl()}/reset-password#token=${token}`;

    // A new request replaces any earlier token, so only the newest link works
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetTokenHash: tokenHash,
          passwordResetExpiresAt: new Date(Date.now() + minutes * 60_000),
        },
      },
    );
    await sendPasswordResetEmail(user.email, user.displayName, url, minutes);
  } catch (err) {
    console.error("Password reset email failed:", err);
    // Delivery failed: don't leave a live token nobody can use
    await User.updateOne(
      { _id: user._id, passwordResetTokenHash: tokenHash },
      { $unset: CLEAR_TOKEN },
    );
  }
}

const invalidToken = () =>
  new AppError(
    400,
    "INVALID_TOKEN",
    "This reset link is invalid or has expired. Please request a new one.",
  );

/** Validates the token, sets the new password, consumes the token and signs out every device. */
export async function resetPassword(token: string, newPassword: string) {
  await connectDb();
  const valid = {
    passwordResetTokenHash: hashToken(token),
    passwordResetExpiresAt: { $gt: new Date() },
  };

  // Cheap check first, so an invalid token never triggers an expensive password hash
  if (!(await User.exists(valid))) throw invalidToken();

  const passwordHash = await hashPassword(newPassword);

  // One atomic step: set the password AND consume the token. Two simultaneous
  // submissions can't both succeed, because only one matches the filter.
  const user = await User.findOneAndUpdate(
    valid,
    {
      $set: { passwordHash },
      $unset: CLEAR_TOKEN,
      $inc: { tokenVersion: 1 }, // invalidates every existing session (JWT) on every device
    },
    { new: true },
  );
  if (!user) throw invalidToken();

  return { email: user.email, displayName: user.displayName };
}
