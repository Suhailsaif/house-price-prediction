"use client";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
      <p className="font-medium">Something went wrong: {error.message}</p>
      <button onClick={reset} className="mt-3 px-3 py-1.5 bg-red-600 text-white rounded text-sm">
        Try again
      </button>
    </div>
  );
}
