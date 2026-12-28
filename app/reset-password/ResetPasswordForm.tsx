"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ResetPasswordForm() {
  const router = useRouter();
  const tokenRef = useRef(""); // the token lives in memory only
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  // Read the token from the URL fragment, then remove it from the address bar and history
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get(
      "token",
    );
    if (token) tokenRef.current = token; // dev StrictMode runs this twice: keep the first value
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErrors({});
    setMessage("");

    if (!tokenRef.current) {
      setMessage(
        "This reset link is invalid or has expired. Please request a new one.",
      );
      return;
    }
    if (f.get("newPassword") !== f.get("confirmPassword")) {
      setErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: tokenRef.current,
          newPassword: f.get("newPassword"),
          confirmPassword: f.get("confirmPassword"),
        }),
      });
      if (res.ok) {
        tokenRef.current = "";
        setDone(true);
        setTimeout(() => router.replace("/login"), 3000);
        return;
      }
      const data = await res.json().catch(() => null);
      const fieldErrors: Record<string, string> =
        data?.error?.fieldErrors ?? {};
      setErrors(fieldErrors);
      setMessage(
        fieldErrors.token ?? data?.error?.message ?? "Something went wrong.",
      );
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const type = show ? "text" : "password";
  const field = "w-full rounded border border-neutral-700 bg-neutral-900 p-2";
  const err = (k: string) =>
    errors[k] && (
      <p role="alert" className="text-sm text-red-400">
        {errors[k]}
      </p>
    );

  if (done) {
    return (
      <main className="mx-auto max-w-sm p-6">
        <h1 className="mb-4 text-2xl font-semibold">Password changed</h1>
        <p role="status" className="text-neutral-300">
          Your password was changed and you were signed out everywhere. Taking
          you to the login page…
        </p>
        <p className="mt-4 text-sm">
          <Link href="/login" className="underline">
            Log in now
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-semibold">Choose a new password</h1>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <label className="block">
          New password (at least 10 characters)
          <input
            name="newPassword"
            type={type}
            required
            autoComplete="new-password"
            className={field}
          />
        </label>
        {err("newPassword")}
        <label className="block">
          Confirm new password
          <input
            name="confirmPassword"
            type={type}
            required
            autoComplete="new-password"
            className={field}
          />
        </label>
        {err("confirmPassword")}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />{" "}
          Show passwords
        </label>
        {message && (
          <p role="alert" className="text-sm text-red-400">
            {message}
          </p>
        )}
        <button
          disabled={pending}
          className="w-full rounded bg-amber-500 p-2 font-medium text-black disabled:opacity-60"
        >
          {pending ? "Saving…" : "Change password"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Link not working?{" "}
        <Link href="/forgot-password" className="underline">
          Request a new one
        </Link>
      </p>
    </main>
  );
}
