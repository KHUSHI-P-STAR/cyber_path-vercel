"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { StorageMode, UserStateAction, UserStateContextValue } from "@/app/types/user-state";
import { UserStateContext } from "@/hooks/useUserState";
import {
  createInitialStore,
  hydrateActionFromLoad,
  reduceUserState,
  shouldSave,
  type UserStateStore,
} from "@/lib/state/reduceUserState";
import { createUserStateStorage, type UserStateStorage } from "@/lib/storage/adapter";

export interface UserStateProviderProps {
  children: ReactNode;
  storage?: UserStateStorage;
}

export function UserStateProvider({ children, storage }: UserStateProviderProps) {
  const [adapter] = useState<UserStateStorage>(() => storage ?? createUserStateStorage());
  const [store, setStore] = useState<UserStateStore>(() => createInitialStore());
  const [storageFailed, setStorageFailed] = useState<boolean>(
    () => adapter.getMode() === "memory-only" || adapter.load().kind === "unavailable"
  );

  const storeRef = useRef<UserStateStore>(store);

  useEffect(() => {
    const mode = adapter.getMode();
    const loaded = adapter.load();
    const action = hydrateActionFromLoad(loaded, mode);
    const nextStore = reduceUserState(storeRef.current, action);
    storeRef.current = nextStore;
    setStore(nextStore);
  }, [adapter]);

  const dispatch = useCallback(
    (action: UserStateAction) => {
      const prev = storeRef.current;
      const next = reduceUserState(prev, action);
      if (next === prev) return;

      storeRef.current = next;
      setStore(next);

      if (!shouldSave(prev, next)) return;

      const saveResult = adapter.save(next.state);
      if (!saveResult.saved && saveResult.reason !== "invalid-state") {
        setStorageFailed(true);
      }
    },
    [adapter]
  );

  const value = useMemo<UserStateContextValue>(() => {
    const effectiveMode: StorageMode =
      storageFailed || store.meta.storageMode === "memory-only" ? "memory-only" : "persistent";

    return {
      state: store.state,
      meta: {
        ...store.meta,
        storageMode: effectiveMode,
      },
      dispatch,
    };
  }, [store, storageFailed, dispatch]);

  return <UserStateContext.Provider value={value}>{children}</UserStateContext.Provider>;
}