import { scopedThreadKey } from "@t3tools/client-runtime/environment";
import { useMatches } from "@tanstack/react-router";
import { useState } from "react";

import {
  getAppModalReturnThreadTarget,
  getAppModalReturnWorkspacePage,
  isAppModalPage,
  workspacePageForLocation,
} from "../components/sidebar/mainAppLocation";
import type { ThreadRouteTarget } from "../threadRoutes";
import { useThreadRouteTarget } from "./useThreadRouteTarget";

function threadRouteTargetKey(target: ThreadRouteTarget | null) {
  if (!target) return null;
  return target.kind === "server" ? scopedThreadKey(target.threadRef) : target.draftId;
}

/** Settings and Usage render over the thread that opened them; that thread stays the shown one. */
export function useShownThreadRouteTarget() {
  const routeTarget = useThreadRouteTarget();
  // Read matches, not location, so this agrees with the params useThreadRouteTarget reads.
  const modalOpen = useMatches({
    select: (matches) => matches.some((match) => isAppModalPage(match.pathname)),
  });
  const [backgroundTarget, setBackgroundTarget] = useState(() =>
    modalOpen ? getAppModalReturnThreadTarget() : routeTarget,
  );
  const routePage = useMatches({
    select: (matches) => {
      const match = matches.at(-1);
      return match ? workspacePageForLocation(match.pathname, match.search) : null;
    },
  });
  const [backgroundPage, setBackgroundPage] = useState(() =>
    modalOpen ? getAppModalReturnWorkspacePage() : routePage,
  );
  if (!modalOpen && backgroundPage !== routePage) setBackgroundPage(routePage);
  if (!modalOpen && threadRouteTargetKey(backgroundTarget) !== threadRouteTargetKey(routeTarget)) {
    setBackgroundTarget(routeTarget);
  }
  return {
    shownTarget: modalOpen ? backgroundTarget : routeTarget,
    shownPage: modalOpen ? backgroundPage : routePage,
    modalOpen,
  };
}
