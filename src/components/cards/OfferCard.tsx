import { Tag } from "lucide-react";

export function OfferCard({ title, description, discount }: {
  title: string;
  description: string;
  discount: string;
}) {
  return (
    <article className="flex items-center gap-4 rounded-xl bg-orange-50 p-5">
      <Tag className="size-8 shrink-0 text-orange-600" />
      <div><p className="font-bold text-orange-700">{discount}</p><h3 className="font-semibold">{title}</h3><p className="text-sm text-muted-foreground">{description}</p></div>
    </article>
  );
}
