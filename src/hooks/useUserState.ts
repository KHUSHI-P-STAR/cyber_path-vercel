"use client";

import { createContext, useContext } from "react";
import type { UserStateContextValue } from "@/app/types/user-state";

/** Holds the learner's state, how it was loaded, and a dispatch function. */
export const UserStateContext = createContext<UserStateContextValue | null>(null);

/**
 * The learner's state and a way to change it.
 *
 * Until `meta.hydration` is "ready", `state` is the default state, not what is saved.
 * Show neutral content until then, so the page matches the server render and does not flash.
 */
export function useUserState(): UserStateContextValue {
  const value = useContext(UserStateContext);
  if (!value) {
    throw new Error("useUserState must be used inside <UserStateProvider>.");
  }
  return value;
}