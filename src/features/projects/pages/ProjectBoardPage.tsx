import { useParams } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, Page, PageHeader } from "@/components/ui/Page";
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
      <Page>
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <div className="grid gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-64 w-full" />
          ))}
        </div>
      </Page>
    );
  if (!project)
    return (
      <EmptyState
        title="Project not found"
        description="It may have been removed or you may no longer have access."
      />
    );
  return (
    <Page className="max-w-none">
      <PageHeader
        title={project.name}
        description={project.description || "No project description yet."}
        marker={
          <span
            className="h-3 w-3 shrink-0 rounded-full ring-4 ring-muted"
            style={{ backgroundColor: project.color }}
          />
        }
        actions={
          <>
          {project.createdBy === currentUser.id && (
            <Button
              variant="outline"
              aria-label="Add member"
              onClick={() => setShowInvite((v) => !v)}
            >
              <Users />
              <span className="hidden sm:inline">Add member</span>
            </Button>
          )}
          <Button onClick={() => addTask.open({ projectId: id })}>
            <Plus />
            New task
          </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground" aria-label="Project members">
        <span className="mr-1 font-medium text-foreground">Members</span>
        {project.members.map((memberId) => (
          <span key={memberId} className="rounded-full bg-muted px-2.5 py-1.5">
            {getMember(memberId).name}
          </span>
        ))}
      </div>
      {showInvite && (
        <form
          className="panel flex max-w-xl flex-col gap-2 border p-3 sm:flex-row"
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
      <div className="grid auto-cols-[minmax(280px,85vw)] grid-flow-col gap-4 overflow-x-auto pb-4 xl:auto-cols-auto xl:grid-flow-row xl:grid-cols-4 xl:overflow-visible">
        {columns.map((status) => {
          const items = tasks.filter((task) => task.status === status);
          return (
            <section
              key={status}
              className="min-w-0 rounded-xl bg-surface p-3.5"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold text-foreground">
                  {statusMeta[status].label}
                </h2>
                <span className="rounded-md bg-background px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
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
                    className="w-full rounded-lg border border-dashed border-border p-5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Add a task
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </Page>
  );
}
