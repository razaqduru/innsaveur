import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
          {item.href ? <Link to={item.href} className="hover:text-orange-600">{item.label}</Link> : <span className="text-foreground">{item.label}</span>}
          {index < items.length - 1 && <ChevronRight className="size-4" />}
        </span>
      ))}
    </nav>
  );
}
