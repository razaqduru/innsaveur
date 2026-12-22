import { CheckCircle2 } from "lucide-react";

export function SuccessMessage({ message }: { message: string }) {
  return <div role="status" className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700"><CheckCircle2 className="size-5" />{message}</div>;
}
