import { useParams } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { useTaskDrawer } from "@/features/tasks/TaskDrawerProvider";
import {
  formatDate,
  getMember,
  getProject,
  getTask,
  priorityMeta,
  statusMeta,
} from "@/features/workspace/model";
export default function TaskPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const task = getTask(id);
  const drawer = useTaskDrawer();
  if (!task)
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
        Task not found.
      </div>
    );
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {getProject(task.projectId)?.name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">{task.title}</h1>
        </div>
        <Button onClick={() => drawer.open(task.id)}>Edit task</Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        <div className="space-y-6">
          <section className="rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {task.description || "No description yet."}
            </p>
          </section>
          <section className="rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold">Subtasks</h2>
            <div className="mt-3 space-y-2">
              {task.subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${subtask.done ? "bg-emerald-500" : "bg-muted-foreground"}`}
                  />
                  {subtask.title}
                </div>
              ))}
              {!task.subtasks.length && (
                <p className="text-sm text-muted-foreground">No subtasks.</p>
              )}
            </div>
          </section>
          <section className="rounded-lg border bg-card p-5">
            <h2 className="text-sm font-semibold">Comments</h2>
            <div className="mt-4 space-y-4">
              {task.comments.map((comment) => (
                <div key={comment.id}>
                  <div className="text-sm font-medium">
                    {getMember(comment.authorId).name}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {comment.text}
                  </p>
                </div>
              ))}
              {!task.comments.length && (
                <p className="text-sm text-muted-foreground">No comments.</p>
              )}
            </div>
          </section>
        </div>
        <aside className="space-y-4 rounded-lg border bg-card p-5 text-sm">
          <Row label="Status" value={statusMeta[task.status].label} />
          <Row label="Priority" value={priorityMeta[task.priority].label} />
          <Row label="Due" value={formatDate(task.dueDate)} />
          <Row label="Created by" value={getMember(task.createdBy).name} />
        </aside>
      </div>
    </div>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
