import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Input } from "@/components/ui/Input";
import { EmptyState, Page, PageHeader, SectionHeader } from "@/components/ui/Page";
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
    <Page narrow>
      <div>
        <PageHeader
          title="Search"
          description="Find tasks, projects, and people across your workspace."
        />
        <div className="relative mt-5">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 rounded-xl pl-10 text-base md:text-base"
            autoFocus
            placeholder="Search tasks, projects, and people…"
            aria-label="Search workspace"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      {q && (
        <p className="text-sm text-muted-foreground">
          {count} {count === 1 ? "result" : "results"} for “{query}”
        </p>
      )}
      {result.tasks.length > 0 && (
        <section>
          <SectionHeader title="Tasks" meta={result.tasks.length} />
          <div className="grid gap-3 md:grid-cols-2">
            {result.tasks.map((task) => (
              <TaskCard key={task.id} task={task} showProject />
            ))}
          </div>
        </section>
      )}
      {result.projects.length > 0 && (
        <section>
          <SectionHeader title="Projects" meta={result.projects.length} />
          <div className="grid gap-3 md:grid-cols-2">
            {result.projects.map((project) => (
              <Link
                key={project.id}
                to="/projects/$id/board"
                params={{ id: project.id }}
                className="panel block border p-4 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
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
              </Link>
            ))}
          </div>
        </section>
      )}
      {result.members.length > 0 && (
        <section>
          <SectionHeader title="People" meta={result.members.length} />
          <div className="grid gap-3 md:grid-cols-2">
            {result.members.map((member) => (
              <div
                key={member.id}
                className="panel flex items-center gap-3 border p-4"
              >
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: member.avatarColor }}
                  aria-hidden="true"
                >
                  {member.initials}
                </span>
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="break-all text-xs text-muted-foreground">
                    {member.email}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {q && count === 0 && (
        <EmptyState
          icon={Search}
          title="No matching results"
          description="Try a shorter term or check the spelling."
        />
      )}
      {!q && (
        <EmptyState
          icon={Search}
          title="Search your workspace"
          description="Enter a task, project, person, or email address to get started."
        />
      )}
    </Page>
  );
}
