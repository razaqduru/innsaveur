import { AlertCircle } from "lucide-react";

export function ErrorState({ message = "Something went wrong.", onRetry }: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border p-6 text-center">
      <AlertCircle className="size-8 text-red-500" />
      <p>{message}</p>
      {onRetry && <button onClick={onRetry} className="rounded-lg bg-orange-500 px-4 py-2 text-white">Try again</button>}
    </div>
  );
}
