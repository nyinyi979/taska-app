import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import {
  members,
  projects,
  labels as allLabels,
  statusMeta,
  priorityMeta,
  type Status,
  type Priority,
} from "@/features/workspace/model";
import { workspaceApi } from "@/features/workspace/api";
import { useRefreshTasks } from "@/features/workspace/queries";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AddTaskCtx {
  open: (defaults?: { projectId?: string; status?: Status }) => void;
}
const Ctx = createContext<AddTaskCtx | null>(null);

export function useAddTask() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAddTask must be inside AddTaskProvider");
  return v;
}

export function AddTaskProvider({ children }: { children: ReactNode }) {
  const [openState, setOpen] = useState(false);
  const [defaults, setDefaults] = useState<{
    projectId?: string;
    status?: Status;
  }>({});

  const openDialog = useCallback(
    (d?: { projectId?: string; status?: Status }) => {
      setDefaults(d ?? {});
      setOpen(true);
    },
    [],
  );

  return (
    <Ctx.Provider value={{ open: openDialog }}>
      {children}
      <AddTaskDialog
        open={openState}
        onOpenChange={setOpen}
        defaults={defaults}
      />
    </Ctx.Provider>
  );
}

interface DialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaults: { projectId?: string; status?: Status };
}

const statuses: Status[] = ["todo", "in_progress", "in_review", "done"];
const priorities: Priority[] = ["low", "medium", "high", "urgent"];

function AddTaskDialog({ open, onOpenChange, defaults }: DialogProps) {
  const refreshWorkspace = useRefreshTasks();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState(
    defaults.projectId ?? projects[0]?.id ?? "",
  );
  const [status, setStatus] = useState<Status>(defaults.status ?? "todo");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<string>("");
  const [assignees, setAssignees] = useState<string[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  // Reset when opened.
  useEffect(() => {
    if (open) {
      setTitle("");
      setDescription("");
      setProjectId(defaults.projectId ?? projects[0]?.id ?? "");
      setStatus(defaults.status ?? "todo");
      setPriority("medium");
      setDueDate("");
      setAssignees([]);
      setSelectedLabels([]);
    }
  }, [open, defaults]);

  const projectMembers = useMemo(() => {
    const p = projects.find((pp) => pp.id === projectId);
    return p ? members.filter((m) => p.members.includes(m.id)) : members;
  }, [projectId]);

  const toggleAssignee = (id: string) =>
    setAssignees((a) =>
      a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
    );
  const toggleLabel = (id: string) =>
    setSelectedLabels((a) =>
      a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
    );

  const submit = async () => {
    if (creating) return;
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    setCreating(true);
    try {
      await workspaceApi.createTask({
        title: title.trim(),
        description,
        projectId,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        assigneeIds: assignees,
        labelIds: selectedLabels,
      });
      await refreshWorkspace();
      toast.success("Task created");
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create task",
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!creating) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
          <DialogDescription>
            Create a task in the selected project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              autoFocus
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              rows={3}
              placeholder="Add more detail…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="task-project">Project</Label>
              <Select value={projectId} onValueChange={setProjectId} disabled={!projects.length}>
                <SelectTrigger id="task-project">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                        {p.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!projects.length && (
                <p className="text-xs leading-5 text-destructive">Create a project before adding a task.</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-due-date">Due date</Label>
              <Input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-status">Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as Status)}
              >
                <SelectTrigger id="task-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusMeta[s].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-priority">Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as Priority)}
              >
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((p) => (
                    <SelectItem key={p} value={p}>
                      {priorityMeta[p].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label id="task-assignees-label">Assignees</Label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="task-assignees-label">
              {projectMembers.map((m) => {
                const active = assignees.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAssignee(m.id)}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <span
                      className="grid h-4 w-4 place-items-center rounded-full text-[9px] font-medium text-white"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {m.initials}
                    </span>
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label id="task-labels-label">Labels</Label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="task-labels-label">
              {allLabels.map((l) => {
                const active = selectedLabels.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleLabel(l.id)}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-foreground/40 text-foreground"
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                    style={
                      active ? { backgroundColor: `${l.color}18` } : undefined
                    }
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: l.color }}
                    />
                    {l.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            disabled={creating}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            loading={creating}
            loadingText="Creating task…"
            disabled={!projectId}
            onClick={submit}
          >
            Create task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
