"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteDrinkButtonProps = {
  id: number | string;
  name: string;
};

export default function DeleteDrinkButton({
  id,
  name,
}: DeleteDrinkButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!window.confirm(`Delete "${name}" from the drinks menu?`)) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/drinks?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        throw new Error(`Unable to delete drink (status ${response.status}).`);
      }

      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete drink. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        aria-label={`Delete ${name}`}
        title={`Delete ${name}`}
        disabled={isDeleting}
        onClick={handleDelete}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e7eae5] bg-white text-lg leading-none text-[#69756d] transition-colors hover:border-[#f1d0cd] hover:bg-[#fff5f3] hover:text-[#9b3b32] focus:outline-none focus:ring-2 focus:ring-[#193d32] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isDeleting ? "…" : "×"}
      </button>
      {error && (
        <span
          role="alert"
          className="mt-1 max-w-48 rounded-lg bg-[#fff5f3] px-2 py-1 text-right text-xs text-[#9b3b32]"
        >
          {error}
        </span>
      )}
    </div>
  );
}
