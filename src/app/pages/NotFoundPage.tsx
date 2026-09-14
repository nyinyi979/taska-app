import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
export default function NotFoundComponent() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4">
      <div className="panel max-w-sm border p-8 text-center">
        <div className="text-5xl font-semibold tabular-nums tracking-[-0.04em]">404</div>
        <h1 className="mt-4 text-lg font-semibold">Page not found</h1>
        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">The page may have moved or the link may be incorrect.</p>
        <Button asChild className="mt-5">
          <Link to="/">Back to Taska</Link>
        </Button>
      </div>
    </div>
  );
}
