import { useLayoutEffect, useRef } from "react";

import { useWorkspaceViewStore, type WorkspaceScrollKey } from "../workspaceViewStore";

export function useRememberedWorkspaceScroll<T extends HTMLElement = HTMLDivElement>(
  view: WorkspaceScrollKey,
  resetKey: string,
) {
  const ref = useRef<T>(null);
  const previousReset = useRef(resetKey);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- restores and records the scroll position of the mounted DOM scroller
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.scrollTop = useWorkspaceViewStore.getState().scroll[view];
    const remember = () =>
      useWorkspaceViewStore.getState().actions.rememberScroll(view, node.scrollTop);
    node.addEventListener("scroll", remember, { passive: true });
    return () => {
      remember();
      node.removeEventListener("scroll", remember);
    };
  }, [view]);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- changing a filter starts the current DOM scroller at its first result
  useLayoutEffect(() => {
    if (previousReset.current !== resetKey && ref.current) ref.current.scrollTop = 0;
    previousReset.current = resetKey;
  }, [resetKey]);
  return ref;
}
