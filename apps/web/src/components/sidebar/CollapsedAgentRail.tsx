import { useAtomValue } from "@effect/atom-react";
import { scopeThreadRef, scopedThreadKey } from "@t3tools/client-runtime/environment";
import { threadKey } from "@t3tools/client-runtime/state/entities";
import { Link, useRouterState } from "@tanstack/react-router";
import { useGT, useMessages } from "gt-react";
import { Bot, Pause, Settings } from "lucide-react";
import {
  useDelegatedUnderParent,
  useHiddenThreadKeys,
  useProjects,
  useQuietThreadShells,
} from "../../state/entities";
import { liveShellEnvironmentIdsAtom } from "../../state/shell";
import { buildThreadRouteParams } from "../../threadRoutes";
import { workspaceAreaProps } from "../../lib/workspaceFocus";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import { filterSidebarV2VisibleThreads, resolveWindowTitleThreadStatus } from "../Sidebar.logic";
import { resolveBackgroundThreadRequest } from "../backgroundThreadAnnouncement";
import { useSidebar } from "../ui/sidebar";
import { Tooltip, TooltipTrigger, TooltipPopup } from "../ui/tooltip";
import { sidebarProviderEntriesAtom } from "./providerEntries";
import { SidebarSubagents } from "./SidebarSubagents";

function AgentRailContents() {
  const gt = useGT();
  const messages = useMessages();
  const inFeed = useRouterState({
    select: (state) => /^\/feed(?:\/|$)/.test(state.location.pathname),
  });
  const threads = useQuietThreadShells();
  const delegated = useDelegatedUnderParent();
  const hidden = useHiddenThreadKeys();
  const live = useAtomValue(liveShellEnvironmentIdsAtom);
  const providers = useAtomValue(sidebarProviderEntriesAtom);
  const projects = useProjects();
  const projectsByKey = new Map(
    projects.map((p) => [`${p.environmentId}\u0000${p.id}`, p] as const),
  );

  return (
    <nav data-slot="agent-rail" {...workspaceAreaProps("sidebar", 0)} aria-label={gt("Threads")}>
      <Link
        to="/feed"
        title={gt("Agents")}
        aria-label={gt("Agents")}
        aria-current={inFeed ? "page" : undefined}
      >
        <Bot size={16} strokeWidth={2} aria-hidden="true" />
      </Link>
      <SidebarSubagents compact />
      <div data-slot="active-agents">
        {filterSidebarV2VisibleThreads(threads, null, delegated).map((thread) => {
          const ref = scopeThreadRef(thread.environmentId, thread.id);
          if (!live.has(thread.environmentId) || hidden.has(threadKey(ref))) return null;
          const status = resolveWindowTitleThreadStatus(thread, messages);
          if (!status) return null;
          const waiting = resolveBackgroundThreadRequest(thread).request !== null;
          const instance = thread.runtime?.providerInstanceId ?? thread.modelSelection.instanceId;
          const provider = providers.get(thread.environmentId)?.get(instance);
          const project = projectsByKey.get(`${thread.environmentId}\u0000${thread.projectId}`);
          const label = [project?.title, thread.title, provider?.displayName ?? instance, status]
            .filter(Boolean)
            .join(" · ");
          return (
            <Tooltip key={scopedThreadKey(ref)}>
              <TooltipTrigger
                render={
                  <Link
                    to={inFeed ? "/feed/$environmentId/$threadId" : "/$environmentId/$threadId"}
                    search={inFeed ? { panel: "conversation" } : {}}
                    params={buildThreadRouteParams(ref)}
                    data-slot="agent-link"
                    data-attention={waiting}
                    aria-label={label}
                  />
                }
              >
                {provider ? (
                  <ProviderInstanceIcon {...provider} size="compact" />
                ) : (
                  <Bot size={16} strokeWidth={2} aria-hidden="true" />
                )}
                {waiting && <Pause data-slot="agent-pause" aria-hidden />}
              </TooltipTrigger>
              <TooltipPopup side="right">{label}</TooltipPopup>
            </Tooltip>
          );
        })}
      </div>
      <Link to="/settings" title={gt("Settings")} aria-label={gt("Settings")}>
        <Settings size={16} strokeWidth={2} aria-hidden="true" />
      </Link>
    </nav>
  );
}

export function CollapsedAgentRail() {
  const { open, isMobile } = useSidebar();
  return open || isMobile ? null : <AgentRailContents />;
}
