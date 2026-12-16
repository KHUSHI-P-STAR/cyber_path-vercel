import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import type { StorageLoadResult, StorageMode, UserState } from "@/app/types/user-state";
import { UserStateProvider } from "@/components/providers/UserStateProvider";
import type { SaveResult, UserStateStorage } from "@/lib/storage/adapter";
import { createDefaultUserState } from "@/lib/storage/defaultState";

export interface FakeAdapterOptions {
  mode?: StorageMode;
}

export interface FakeAdapter {
  adapter: UserStateStorage;
  saves: UserState[];
}

export function fakeAdapter(
  load: StorageLoadResult = { kind: "empty" },
  options: FakeAdapterOptions = {},
): FakeAdapter {
  const saves: UserState[] = [];
  const mode: StorageMode = options.mode ?? "persistent";
  let currentLoad: StorageLoadResult = load;

  const adapter: UserStateStorage = {
    load: () => currentLoad,
    save: (state: UserState): SaveResult => {
      if (mode === "memory-only") {
        return { saved: false, reason: "memory-only" };
      }
      saves.push(state);
      currentLoad = { kind: "ok", state };
      return { saved: true };
    },
    clear: () => {
      currentLoad = { kind: "empty" };
    },
    getMode: () => mode,
  };

  return { adapter, saves };
}

export function savedState(overrides: Partial<UserState> = {}): StorageLoadResult {
  return {
    kind: "ok",
    state: {
      ...createDefaultUserState(),
      ...overrides,
    },
  };
}

export interface RenderWithStateResult extends RenderResult {
  saves: UserState[];
}

export function renderWithState(
  ui: ReactElement,
  load: StorageLoadResult = { kind: "empty" },
  options: FakeAdapterOptions = {},
): RenderWithStateResult {
  const { adapter, saves } = fakeAdapter(load, options);
  const view = render(
    <UserStateProvider storage={adapter}>{ui}</UserStateProvider>,
  );
  return { ...view, saves };
}

export function renderOnServer(
  ui: ReactElement,
  load: StorageLoadResult = { kind: "empty" },
): string {
  const { adapter } = fakeAdapter(load);
  return renderToString(
    <UserStateProvider storage={adapter}>{ui}</UserStateProvider>,
  );
}
