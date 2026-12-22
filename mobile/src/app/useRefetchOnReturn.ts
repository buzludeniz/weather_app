import { focusManager } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState } from "react-native";

/**
 * A phone app has no window focus, so React Query never asked again for a tab
 * that stayed open: this morning's "No active alerts" was still there tonight.
 * Tell it when the app comes back to the front, and it refreshes stale answers.
 */
export function useRefetchOnReturn() {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      focusManager.setFocused(state === "active");
    });
    return () => subscription.remove();
  }, []);
}
