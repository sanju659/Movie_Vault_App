'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErrors({});
    setMessage('');
    setPending(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: f.get('email') }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setSentMessage(data?.message ?? "If an account exists for that email, we've sent a reset link.");
        return;
      }
      setErrors(data?.error?.fieldErrors ?? {});
      setMessage(data?.error?.message ?? 'Something went wrong.');
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setPending(false);
    }
  }

  const field = 'w-full rounded border border-neutral-700 bg-neutral-900 p-2';

  if (sentMessage) {
    return (
      <main className="mx-auto max-w-sm p-6">
        <h1 className="mb-4 text-2xl font-semibold">Check your email</h1>
        <p role="status" className="text-neutral-300">{sentMessage}</p>
        <p className="mt-3 text-sm text-neutral-400">
          Nothing after a few minutes? Check your spam folder, or{' '}
          <button type="button" onClick={() => setSentMessage('')} className="underline">
            try again
          </button>
          .
        </p>
        <p className="mt-6 text-sm"><Link href="/login" className="underline">Back to login</Link></p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-2 text-2xl font-semibold">Forgot your password?</h1>
      <p className="mb-4 text-sm text-neutral-400">
        Enter the email you registered with and we’ll send you a link to choose a new password.
      </p>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <label className="block">Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        {errors.email && <p role="alert" className="text-sm text-red-400">{errors.email}</p>}
        {message && <p role="alert" className="text-sm text-red-400">{message}</p>}
        <button disabled={pending} className="w-full rounded bg-amber-500 p-2 font-medium text-black disabled:opacity-60">
          {pending ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
      <p className="mt-4 text-sm"><Link href="/login" className="underline">Back to login</Link></p>
    </main>
  );
}