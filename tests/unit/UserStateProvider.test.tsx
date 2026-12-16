// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { UserStateProvider } from "@/components/providers/UserStateProvider";
import { useUserState } from "@/hooks/useUserState";
import { fakeAdapter, savedState } from "../helpers/userState";

afterEach(() => {
  cleanup();
});

function Probe() {
  const { state, meta, dispatch } = useUserState();
  return (
    <div>
      <span data-testid="hydrated">{String(meta.hydration === "ready")}</span>
      <span data-testid="mode">{meta.storageMode}</span>
      <span data-testid="role">{state.selectedRole ?? "none"}</span>
      <button onClick={() => dispatch({ type: "select-role", role: "soc" })}>
        choose soc
      </button>
    </div>
  );
}

describe("UserStateProvider", () => {
  it("hydrates saved state and persists updates", () => {
    const { adapter, saves } = fakeAdapter(savedState({ selectedRole: "vapt" }));
    render(
      <UserStateProvider storage={adapter}>
        <Probe />
      </UserStateProvider>,
    );

    expect(screen.getByTestId("hydrated").textContent).toBe("true");
    expect(screen.getByTestId("mode").textContent).toBe("persistent");
    expect(screen.getByTestId("role").textContent).toBe("vapt");

    fireEvent.click(screen.getByRole("button", { name: "choose soc" }));
    expect(screen.getByTestId("role").textContent).toBe("soc");
    expect(saves.at(-1)?.selectedRole).toBe("soc");
  });

  it("falls back to memory-only when storage is unavailable", () => {
    const { adapter } = fakeAdapter({ kind: "unavailable" }, { mode: "memory-only" });
    render(
      <UserStateProvider storage={adapter}>
        <Probe />
      </UserStateProvider>,
    );

    expect(screen.getByTestId("hydrated").textContent).toBe("true");
    expect(screen.getByTestId("mode").textContent).toBe("memory-only");
  });
});