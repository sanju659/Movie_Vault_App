import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const timezoneSchema = z.string().refine((tz) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}, "Invalid timezone");

export const registerSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required").max(50),
  email,
  password: z.string().min(10, "Use at least 10 characters").max(128),
  timezone: timezoneSchema.default("UTC"),
  acceptedTerms: z.literal(true, { error: "You must accept the terms" }),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(128),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    newPassword: z.string().min(10, "Use at least 10 characters").max(128),
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    path: ["newPassword"],
    message: "Choose a different password",
  });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Enter your password").max(128),
});

export const updateProfileSchema = z.object({
  timezone: timezoneSchema,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .min(20, "This reset link is invalid or has expired.")
      .max(200, "This reset link is invalid or has expired."),
    newPassword: z.string().min(10, "Use at least 10 characters").max(128),
    confirmPassword: z.string().max(128),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
