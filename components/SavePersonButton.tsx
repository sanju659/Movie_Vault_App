
"use client";

import { useOptimistic, useState, useTransition } from "react";
import { FaRegStar, FaStar } from "react-icons/fa";
import { savePersonAction, unsavePersonAction } from "@/server/actions/people";

export default function SavePersonButton({
  personId,
  name,
  saved,
}: {
  personId: number;
  name: string;
  saved: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [isSaved, setOptimistic] = useOptimistic(saved);

  function toggle() {
    setError("");

    startTransition(async () => {
      const next = !isSaved;
      setOptimistic(next);

      const res = next
        ? await savePersonAction(personId)
        : await unsavePersonAction(personId);

      if (!res.ok) setError(res.message);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={isSaved}
        aria-label={`${isSaved ? "Unsave" : "Save"} ${name}`}
        className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-sm disabled:opacity-60 ${
          isSaved
            ? "border-amber-500 bg-amber-500 font-medium text-black"
            : "border-neutral-600 hover:border-neutral-400"
        }`}
      >
        {isSaved ? (
          <>
            <FaStar />
            Saved
          </>
        ) : (
          <>
            <FaRegStar />
            Save
          </>
        )}
      </button>

      {error && (
        <p role="alert" className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
