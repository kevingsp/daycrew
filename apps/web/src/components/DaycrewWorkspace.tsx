import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useNowMinute } from "../hooks/useNowMinute";
import { useRenderedAppearance } from "../hooks/useTheme";
import { readDaycrewSkyMinuteOverride, resolveDaycrewSky } from "../lib/daycrewSky";
import { WindowControlsBackdropContext } from "../lib/windowControlsOverlay";
import "./daycrewWorkspace.css";
import { MobileNavigation } from "./mobile/MobileNavigation";

const SHELL_SKY_TOKEN_KEYS = [
  "--sky-accent-hover",
  "--sky-accent-active",
  "--sky-accent-selected",
  "--sky-accent-border",
  "--sky-focus-ring",
] as const;

export function DaycrewWorkspace({
  children,
  mobileNavigation = true,
}: {
  children: ReactNode;
  mobileNavigation?: boolean;
}) {
  const appearance = useRenderedAppearance();
  // The shared clock emits UTC. Sky phases follow the device's local civil time.
  const local = new Date(useNowMinute() + ":00Z");
  const clockMinute = local.getHours() * 60 + local.getMinutes();
  const minute = readDaycrewSkyMinuteOverride() ?? clockMinute;
  const sky = resolveDaycrewSky(minute, appearance);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const hover = sky.tokens["--sky-accent-hover"];
  const active = sky.tokens["--sky-accent-active"];
  const selected = sky.tokens["--sky-accent-selected"];
  const border = sky.tokens["--sky-accent-border"];
  const focusRing = sky.tokens["--sky-glass-focus-ring"];

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- Propagate sky accent tokens to the outer shell ancestor without removing and re-applying them on every render.
  useLayoutEffect(() => {
    const shell = workspaceRef.current?.closest<HTMLElement>("[data-daycrew-shell]");
    if (!shell) return;
    shell.style.setProperty("--sky-accent-hover", hover);
    shell.style.setProperty("--sky-accent-active", active);
    shell.style.setProperty("--sky-accent-selected", selected);
    shell.style.setProperty("--sky-accent-border", border);
    shell.style.setProperty("--sky-focus-ring", focusRing);
  }, [hover, active, selected, border, focusRing]);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- Clean up shell CSS custom properties only when DaycrewWorkspace unmounts.
  useLayoutEffect(() => {
    const shell = workspaceRef.current?.closest<HTMLElement>("[data-daycrew-shell]");
    if (!shell) return;
    return () => {
      for (const property of SHELL_SKY_TOKEN_KEYS) {
        shell.style.removeProperty(property);
      }
    };
  }, []);

  return (
    <div
      ref={workspaceRef}
      data-slot="daycrew-workspace"
      data-sky-phase={sky.phase}
      data-sky-polarity={sky.polarity}
      data-sky-cross-polarity={!sky.samePolarity || undefined}
      style={sky.style}
    >
      <WindowControlsBackdropContext value={sky.polarity}>{children}</WindowControlsBackdropContext>
      {mobileNavigation ? <MobileNavigation /> : null}
    </div>
  );
}
