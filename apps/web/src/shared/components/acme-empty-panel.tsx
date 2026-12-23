import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AcmeEmptyPanelProps = {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function AcmeEmptyPanel({ title, description, children, className }: AcmeEmptyPanelProps) {
  return (
    <div
      className={cn("acme-empty flex flex-col items-center gap-3 text-center", className)}
      role="status"
    >
      <p className="text-base font-medium text-foreground/90">{title}</p>
      {description ? <p className="max-w-md text-sm text-acme-muted">{description}</p> : null}
      {children ? <div className="mt-1">{children}</div> : null}
    </div>
  );
}