import type { ElementType, ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function Page({
  children,
  narrow = false,
  className,
}: {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(narrow ? "page-shell-narrow" : "page-shell", className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  marker,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  marker?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-3">
          {marker}
          <h1 className="page-title min-w-0 break-words">{title}</h1>
        </div>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeader({
  title,
  meta,
  action,
  className,
}: {
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex min-h-8 items-center justify-between gap-3", className)}>
      <div className="flex min-w-0 items-baseline gap-2">
        <h2 className="section-heading min-w-0 break-words">{title}</h2>
        {meta && <span className="text-xs tabular-nums text-muted-foreground">{meta}</span>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ElementType;
  className?: string;
}) {
  return (
    <div className={cn("empty-state", className)}>
      <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-3 font-medium text-foreground">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm leading-6">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
