import { Link, useRouterState } from "@tanstack/react-router";
import { Search, Bell, Menu, PanelLeft } from "lucide-react";
import {
  currentUser,
  projects,
  getTask,
  notifications,
} from "@/features/workspace/model";
import { useCommandPalette } from "@/app/providers/CommandPaletteProvider";
import { useSidebarState } from "@/app/providers/SidebarProvider";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export function TopBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setOpen } = useCommandPalette();
  const { toggle, isMobile } = useSidebarState();

  const crumbs = buildCrumbs(pathname);

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-card/85 px-3 backdrop-blur-md sm:px-5">
      <button
        onClick={toggle}
        aria-label="Toggle sidebar"
        className="icon-button"
      >
        {isMobile ? (
          <Menu className="h-4 w-4" />
        ) : (
          <PanelLeft className="h-4 w-4" />
        )}
      </button>

      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((c, i) => (
          <div key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span aria-hidden="true" className="text-muted-foreground/40">/</span>}
            {c.to ? (
              <Link
                to={c.to}
                params={c.params as never}
                title={c.label}
                className="truncate text-muted-foreground transition hover:text-foreground"
              >
                {c.label}
              </Link>
            ) : (
              <span title={c.label} className="truncate font-medium text-foreground">
                {c.label}
              </span>
            )}
          </div>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={() => setOpen(true)}
          className="icon-button md:hidden"
          aria-label="Search workspace"
        >
          <Search className="h-4 w-4" />
        </button>
        <button
          onClick={() => setOpen(true)}
          className="hidden h-9 min-w-44 items-center gap-2 rounded-lg border border-input bg-background px-3 text-xs text-muted-foreground transition-colors hover:border-border hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search workspace</span>
          <kbd className="ml-auto rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>
        <ThemeToggle />
        <Link
          to="/inbox"
          className="icon-button relative"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {notifications.some((notification) => !notification.read) && (
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-card" />
          )}
        </Link>
        <span
          className="ml-0.5 grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold text-white ring-2 ring-background"
          style={{ backgroundColor: currentUser.avatarColor }}
          role="img"
          aria-label={currentUser.name}
        >
          {currentUser.initials}
        </span>
      </div>
    </header>
  );
}

interface Crumb {
  label: string;
  to?: string;
  params?: Record<string, string>;
}

function buildCrumbs(pathname: string): Crumb[] {
  if (pathname === "/") return [{ label: "Home" }];
  if (pathname.startsWith("/inbox")) return [{ label: "Inbox" }];
  if (pathname.startsWith("/my-tasks")) return [{ label: "My Tasks" }];
  if (pathname.startsWith("/settings")) return [{ label: "Settings" }];
  if (pathname.startsWith("/search")) return [{ label: "Search" }];
  if (pathname.startsWith("/projects/")) {
    const parts = pathname.split("/").filter(Boolean);
    const id = parts[1];
    const project = projects.find((p) => p.id === id);
    const view = parts[2] ?? "board";
    return [
      { label: "Projects" },
      { label: project?.name ?? id, to: "/projects/$id/board", params: { id } },
      { label: view[0]?.toUpperCase() + view.slice(1) },
    ];
  }
  if (pathname.startsWith("/tasks/")) {
    const id = pathname.split("/")[2];
    const t = id ? getTask(id) : null;
    return [{ label: "Tasks" }, { label: t?.title ?? "Task" }];
  }
  return [{ label: "Home" }];
}
