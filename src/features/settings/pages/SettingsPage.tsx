import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { useRefreshProjects } from "@/features/workspace/queries";
import { workspaceApi } from "@/features/workspace/api";
import { currentUser, projects } from "@/features/workspace/model";
export default function SettingsPage() {
  const refresh = useRefreshProjects();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#7c3aed");
  const [saving, setSaving] = useState(false);
  const [memberEmails, setMemberEmails] = useState("");
  const create = async () => {
    if (!name.trim()) return toast.error("Project name is required");
    setSaving(true);
    try {
      await workspaceApi.createProject({
        name: name.trim(),
        description,
        color,
        memberEmails: memberEmails
          .split(",")
          .map((email) => email.trim())
          .filter(Boolean),
      });
      await refresh();
      setName("");
      setDescription("");
      setMemberEmails("");
      toast.success("Project created");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create project",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your profile and projects.
        </p>
      </div>
      <section className="rounded-lg border bg-card p-5">
        <h2 className="font-semibold">Profile</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Name</Label>
            <Input className="mt-1.5" value={currentUser.name} disabled />
          </div>
          <div>
            <Label>Email</Label>
            <Input className="mt-1.5" value={currentUser.email} disabled />
          </div>
        </div>
      </section>
      <section className="rounded-lg border bg-card p-5">
        <h2 className="font-semibold">Create a project</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You currently have access to {projects.length} projects.
        </p>
        <div className="mt-4 space-y-4">
          <div>
            <Label htmlFor="project-name">Name</Label>
            <Input
              id="project-name"
              className="mt-1.5"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Website launch"
            />
          </div>
          <div>
            <Label htmlFor="project-description">Description</Label>
            <Textarea
              id="project-description"
              className="mt-1.5"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="project-color">Color</Label>
            <Input
              id="project-color"
              className="mt-1.5 h-10 w-20 p-1"
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="project-members">Invite members by email</Label>
            <Input
              id="project-members"
              className="mt-1.5"
              type="text"
              value={memberEmails}
              onChange={(event) => setMemberEmails(event.target.value)}
              placeholder="alex@example.com, sam@example.com"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Invitees must already have a registered Taska account.
            </p>
          </div>
          <Button
            loading={saving}
            loadingText="Creating project…"
            onClick={create}
          >
            Create project
          </Button>
        </div>
      </section>
    </div>
  );
}
