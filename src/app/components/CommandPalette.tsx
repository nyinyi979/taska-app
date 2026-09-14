import { useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Hash, Folder, User, ArrowRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { useCommandPalette } from "@/app/providers/CommandPaletteProvider";
import {
  tasks,
  projects,
  members,
  getProject,
} from "@/features/workspace/model";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette();
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { open: openTask } = useTaskDrawer();

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return { tasks: [], projects: [], members: [] };
    return {
      tasks: tasks.filter((t) => t.title.toLowerCase().includes(s)).slice(0, 5),
      projects: projects
        .filter((p) => p.name.toLowerCase().includes(s))
        .slice(0, 5),
      members: members
        .filter(
          (m) =>
            m.name.toLowerCase().includes(s) ||
            m.email.toLowerCase().includes(s),
        )
        .slice(0, 5),
    };
  }, [q]);

  const close = () => {
    setOpen(false);
    setQ("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0 overflow-hidden p-0 sm:top-[18%] [&>button.absolute]:hidden">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tasks, projects, members…"
            aria-label="Search tasks, projects, and members"
            className="flex-1 border-0 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground focus:ring-0"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {!q && (
            <div className="px-5 py-10 text-center">
              <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Search className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-medium text-foreground">Search your workspace</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Find a task, open a project, or look up a teammate.
              </p>
            </div>
          )}

          {q && results.tasks.length > 0 && (
            <Section title="Tasks">
              {results.tasks.map((t) => {
                const p = getProject(t.projectId);
                return (
                  <ResultRow
                    key={t.id}
                    icon={
                      <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                    }
                    title={t.title}
                    subtitle={p?.name}
                    onSelect={() => {
                      close();
                      openTask(t.id);
                    }}
                  />
                );
              })}
            </Section>
          )}
          {q && results.projects.length > 0 && (
            <Section title="Projects">
              {results.projects.map((p) => (
                <ResultRow
                  key={p.id}
                  icon={
                    <Folder
                      className="h-3.5 w-3.5"
                      style={{ color: p.color }}
                    />
                  }
                  title={p.name}
                  subtitle={p.description}
                  onSelect={() => {
                    close();
                    navigate({
                      to: "/projects/$id/board",
                      params: { id: p.id },
                    });
                  }}
                />
              ))}
            </Section>
          )}
          {q && results.members.length > 0 && (
            <Section title="Members">
              {results.members.map((m) => (
                <ResultRow
                  key={m.id}
                  icon={<User className="h-3.5 w-3.5 text-muted-foreground" />}
                  title={m.name}
                  subtitle={m.email}
                  onSelect={close}
                />
              ))}
            </Section>
          )}
          {q &&
            !results.tasks.length &&
            !results.projects.length &&
            !results.members.length && (
              <div className="px-3 py-8 text-center text-sm text-muted-foreground">
                No results for "{q}"
              </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-2">
      <div className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}

function ResultRow({
  icon,
  title,
  subtitle,
  onSelect,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      {icon}
      <div className="min-w-0 flex-1">
        <div title={title} className="truncate font-medium text-foreground">{title}</div>
        {subtitle && (
          <div title={subtitle} className="truncate text-xs text-muted-foreground">
            {subtitle}
          </div>
        )}
      </div>
      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
    </button>
  );
}
