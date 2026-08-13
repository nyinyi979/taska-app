import type { ReactNode } from "react";
import { CheckSquare2 } from "lucide-react";
import { ThemeToggle } from "@/app/components/ThemeToggle";
export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-muted/30 px-4">
      <div className="fixed right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground">
            <CheckSquare2 className="h-6 w-6" />
          </div>
          <div className="mt-3 text-xl font-semibold">Taska</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
