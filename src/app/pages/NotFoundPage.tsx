import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
export default function NotFoundComponent() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="text-center">
        <div className="text-6xl font-semibold">404</div>
        <p className="mt-3 text-muted-foreground">That page does not exist.</p>
        <Button asChild className="mt-5">
          <Link to="/">Back to Taska</Link>
        </Button>
      </div>
    </div>
  );
}
