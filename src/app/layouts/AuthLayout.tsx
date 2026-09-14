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
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-background px-4 py-12">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-primary" />
      <div className="fixed right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative w-full max-w-[26rem]">
        <div className="mb-7 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_var(--primary)]">
            <CheckSquare2 className="h-6 w-6" />
          </div>
          <div className="mt-3 text-xl font-semibold tracking-[-0.02em]">Taska</div>
        </div>
        <div className="panel border p-6 sm:p-7">
          <h1 className="text-2xl font-semibold tracking-[-0.025em]">{title}</h1>
          <p className="mb-7 mt-1.5 text-sm leading-6 text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
