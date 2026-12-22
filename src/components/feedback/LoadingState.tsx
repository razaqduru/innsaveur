import { LoaderCircle } from "lucide-react";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-muted-foreground">
      <LoaderCircle className="size-8 animate-spin text-orange-500" />
      <p>{message}</p>
    </div>
  );
}
