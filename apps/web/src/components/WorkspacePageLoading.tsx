import { useGT } from "gt-react";

import { isElectron } from "../env";
import { SidebarInset } from "./ui/sidebar";
import { WorkspacePageHeader } from "./WorkspacePageHeader";

export function WorkspaceContentLoading() {
  const gt = useGT();
  return (
    <div role="status" aria-label={gt("Loading…")} aria-busy="true" className="min-h-0 flex-1">
      <div
        aria-hidden="true"
        className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-8"
      >
        <div className="h-8 w-40 rounded-lg bg-(--sky-accent-hover)" />
        <div className="h-9 w-80 max-w-full rounded-xl bg-(--sky-accent-hover)" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-48 rounded-2xl bg-(--sky-accent-hover)" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkspacePageLoading() {
  return (
    <SidebarInset data-sky-surface="loading" className="h-full min-h-0 overflow-hidden">
      <WorkspacePageHeader electron={isElectron} data-workspace-topbar="" />
      <WorkspaceContentLoading />
    </SidebarInset>
  );
}
