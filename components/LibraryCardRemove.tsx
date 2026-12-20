"use client";

import { useState, useTransition } from "react";
import { removeAction } from "@/server/actions/library";
import type { MediaType } from "@/lib/media";

export default function LibraryCardRemove({
  mediaType,
  tmdbId,
  title,
}: {
  mediaType: MediaType;
  tmdbId: number;
  title: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    setError("");
    startTransition(async () => {
      // false = keep any recorded viewings (they stay in your history)
      const res = await removeAction(mediaType, tmdbId, false);
      if (!res.ok) setError(res.message);
      // On success the action revalidates /collection, so this card disappears
    });
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Remove ${title} from your library`}
        className="mt-2 rounded border border-neutral-700 px-2 py-1 text-xs text-neutral-300 hover:border-red-600 hover:text-red-400"
      >
        Remove
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-label={`Confirm removing ${title}`}
      className="mt-2 space-y-2 text-xs"
    >
      <p className="text-neutral-300">
        Remove from your library? Viewing history is kept.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={remove}
          className="rounded bg-red-600 px-2 py-1 font-medium text-white disabled:opacity-60"
        >
          {pending ? "Removing…" : "Yes, remove"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(false)}
          className="rounded border border-neutral-600 px-2 py-1 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
