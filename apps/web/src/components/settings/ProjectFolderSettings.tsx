import {
  findProjectByPath,
  resolveProjectPathForDispatch,
} from "@t3tools/client-runtime/state/projects";
import { AsyncResult } from "effect/reactivity";
import { useGT } from "gt-react";
import { useId, useLayoutEffect, useRef, useState } from "react";

import { reportProjectFailure } from "../../hooks/useProjectGroupUpdate";
import type { SidebarProjectGroupMember } from "../../sidebarProjectGrouping";
import { useProjects } from "../../state/entities";
import { projectEnvironment } from "../../state/projects";
import { useOrchestrationCommand } from "../../state/use-orchestration-command";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

function ProjectFolderEditor({
  member,
  disabled,
  onClose,
}: {
  member: SidebarProjectGroupMember;
  disabled: boolean;
  onClose: () => void;
}) {
  const gt = useGT();
  const projects = useProjects();
  const update = useOrchestrationCommand(projectEnvironment.update, { reportFailure: false });
  const [folder, setFolder] = useState(member.workspaceRoot);
  const [saving, setSaving] = useState(false);
  const savingLock = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const nextPath = resolveProjectPathForDispatch(folder, member.workspaceRoot);
  const conflict = findProjectByPath(
    projects.filter(
      (project) => project.environmentId === member.environmentId && project.id !== member.id,
    ),
    nextPath,
  );
  const canSave =
    !disabled &&
    !saving &&
    folder.trim() !== "" &&
    !conflict &&
    !findProjectByPath([member], nextPath);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- Move focus into the newly revealed folder input on open.
  useLayoutEffect(() => {
    inputRef.current?.focus();
  }, []);

  const save = async () => {
    if (!canSave || savingLock.current) return;
    savingLock.current = true;
    setSaving(true);
    const result = await update({
      environmentId: member.environmentId,
      input: { projectId: member.id, workspaceRoot: nextPath },
    });
    savingLock.current = false;
    setSaving(false);
    if (AsyncResult.isSuccess(result)) onClose();
    else reportProjectFailure(gt("Failed to change project folder"), result);
  };

  return (
    <div className="grid w-full min-w-0 gap-2">
      <Input
        ref={inputRef}
        aria-label={gt("Project folder")}
        aria-invalid={Boolean(conflict) || undefined}
        aria-describedby={conflict ? errorId : undefined}
        value={folder}
        onChange={(event) => setFolder(event.target.value)}
        disabled={saving || disabled}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !saving) {
            event.preventDefault();
            onClose();
          } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void save();
          }
        }}
      />
      {conflict ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {gt("This folder already belongs to another project.")}
        </p>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {gt(
          "Changes the folder used by chats without a worktree. Chat history, existing worktrees and files are kept. Running tasks keep their current folder until their next turn.",
        )}
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={saving} onClick={onClose}>
          {gt("Cancel")}
        </Button>
        <Button disabled={!canSave} onClick={() => void save()}>
          {saving ? gt("Saving…") : gt("Save folder")}
        </Button>
      </div>
    </div>
  );
}

export function ProjectFolderSettings({
  member,
  disabled,
}: {
  member: SidebarProjectGroupMember;
  disabled: boolean;
}) {
  const gt = useGT();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- Restore focus to the Change folder button when closing the editor.
  useLayoutEffect(() => {
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return (
      <Button
        ref={triggerRef}
        size="sm"
        variant="outline"
        disabled={disabled}
        aria-label={gt("Change folder for {path}", { path: member.workspaceRoot })}
        onClick={() => setOpen(true)}
      >
        {gt("Change folder")}
      </Button>
    );
  }
  return (
    <ProjectFolderEditor
      member={member}
      disabled={disabled}
      onClose={() => {
        restoreFocus.current = true;
        setOpen(false);
      }}
    />
  );
}
