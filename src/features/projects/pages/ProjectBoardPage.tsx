import { useParams } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { TaskCard } from "@/features/tasks/components/TaskCard";
import { useAddTask } from "@/features/tasks/components/AddTaskDialog";
import { workspaceApi } from "@/features/workspace/api";
import {
  useRefreshProjects,
  useWorkspaceSectionPending,
} from "@/features/workspace/queries";
import {
  currentUser,
  getMember,
  getProject,
  statusMeta,
  tasksByProject,
  type Status,
} from "@/features/workspace/model";

const columns: Status[] = ["todo", "in_progress", "in_review", "done"];
export default function ProjectBoardPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const project = getProject(id);
  const tasks = tasksByProject(id);
  const addTask = useAddTask();
  const refresh = useRefreshProjects();
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const projectsPending = useWorkspaceSectionPending("projects");
  const tasksPending = useWorkspaceSectionPending("tasks");
  if (projectsPending)
    return (
      <div className="space-y-5">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <div className="grid gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  if (!project)
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
        Project not found.
      </div>
    );
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            <h1 className="text-2xl font-semibold">{project.name}</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {project.description || "No project description yet."}
          </p>
        </div>
        <div className="flex gap-2">
          {project.createdBy === currentUser.id && (
            <Button variant="outline" onClick={() => setShowInvite((v) => !v)}>
              <Users className="mr-2 h-4 w-4" />
              Add member
            </Button>
          )}
          <Button onClick={() => addTask.open({ projectId: id })}>
            <Plus className="mr-2 h-4 w-4" />
            New task
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Members:</span>
        {project.members.map((memberId) => (
          <span key={memberId} className="rounded-full border px-2 py-1">
            {getMember(memberId).name}
          </span>
        ))}
      </div>
      {showInvite && (
        <form
          className="flex max-w-xl gap-2 rounded-lg border bg-card p-3"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!email.trim()) return;
            setInviting(true);
            try {
              await workspaceApi.addProjectMember(id, email.trim());
              await refresh();
              setEmail("");
              setShowInvite(false);
              toast.success("Member added to the project");
            } catch (error) {
              toast.error(
                error instanceof Error
                  ? error.message
                  : "Could not add the member",
              );
            } finally {
              setInviting(false);
            }
          }}
        >
          <Input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Registered Taska email"
            aria-label="Member email"
          />
          <Button loading={inviting} loadingText="Adding…">
            Invite
          </Button>
        </form>
      )}
      <div className="grid gap-4 xl:grid-cols-4">
        {columns.map((status) => {
          const items = tasks.filter((task) => task.status === status);
          return (
            <section
              key={status}
              className="min-w-0 rounded-lg bg-muted/35 p-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {statusMeta[status].label}
                </h2>
                <span className="text-xs text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <div className="space-y-2">
                {tasksPending && <Skeleton className="h-28 w-full" />}
                {!tasksPending &&
                  items.map((task) => <TaskCard key={task.id} task={task} />)}
                {!tasksPending && !items.length && (
                  <button
                    onClick={() => addTask.open({ projectId: id, status })}
                    className="w-full rounded-md border border-dashed border-border p-5 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  >
                    Add a task
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
