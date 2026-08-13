import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { members, projects, tasks } from "@/features/workspace/model";
export default function SearchPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const result = useMemo(
    () => ({
      tasks: q
        ? tasks.filter((task) =>
            `${task.title} ${task.description}`.toLowerCase().includes(q),
          )
        : [],
      projects: q
        ? projects.filter((project) =>
            `${project.name} ${project.description}`.toLowerCase().includes(q),
          )
        : [],
      members: q
        ? members.filter((member) =>
            `${member.name} ${member.email}`.toLowerCase().includes(q),
          )
        : [],
    }),
    [q],
  );
  const count =
    result.tasks.length + result.projects.length + result.members.length;
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Search</h1>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-11 pl-10"
            autoFocus
            placeholder="Search tasks, projects, and people…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      {q && (
        <p className="text-sm text-muted-foreground">
          {count} results for “{query}”
        </p>
      )}
      {result.tasks.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold">Tasks</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {result.tasks.map((task) => (
              <TaskCard key={task.id} task={task} showProject />
            ))}
          </div>
        </section>
      )}
      {result.projects.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold">Projects</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {result.projects.map((project) => (
              <div key={project.id} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2 font-medium">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: project.color }}
                  />
                  {project.name}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {project.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      {result.members.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold">People</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {result.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-lg border bg-card p-4"
              >
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-xs text-white"
                  style={{ backgroundColor: member.avatarColor }}
                >
                  {member.initials}
                </span>
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {member.email}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {q && count === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          No matching results.
        </div>
      )}
    </div>
  );
}
