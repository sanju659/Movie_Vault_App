"use client";

import { useState, useTransition } from "react";
import { unsavePersonAction } from "@/server/actions/people";

export default function SavedPersonRemove({
  personId,
  name,
}: {
  personId: number;
  name: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function remove() {
    setError("");
    startTransition(async () => {
      const res = await unsavePersonAction(personId);
      if (!res.ok) setError(res.message); // on success the card disappears after revalidation
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        aria-label={`Unsave ${name}`}
        className="mt-2 rounded border border-neutral-700 px-2 py-1 text-xs text-neutral-300 hover:border-red-600 hover:text-red-400 disabled:opacity-60"
      >
        {pending ? "Removing…" : "Unsave"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
