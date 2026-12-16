"use client";

import { useState } from "react";
import { useUserState } from "@/hooks/useUserState";
import { NEXT_THEME, THEME_LABEL } from "@/lib/theme/resolveTheme";
import { buttonClasses } from "@/components/ui/buttonStyles";

/** Cycles System, Light, Dark. The choice is saved with the rest of the learner's settings. */
export function ThemeToggle() {
  const { state, meta, dispatch } = useUserState();
  const [announcement, setAnnouncement] = useState("");
  const ready = meta.hydration === "ready";

  function change(): void {
    const next = NEXT_THEME[state.theme];
    dispatch({ type: "set-theme", theme: next });
    setAnnouncement(`Theme set to ${THEME_LABEL[next]}.`);
  }

  return (
    <div>
      <button type="button" onClick={change} disabled={!ready} className={buttonClasses("ghost")}>
        {ready ? `Theme: ${THEME_LABEL[state.theme]}` : "Theme"}
      </button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}