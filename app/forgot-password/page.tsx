import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth/session";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  if (await getCurrentUser()) redirect("/settings/account"); // signed-in users change it there
  return <ForgotPasswordForm />;
}
