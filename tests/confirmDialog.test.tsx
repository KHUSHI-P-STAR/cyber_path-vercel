// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

afterEach(cleanup);

function Harness({ onConfirm = () => {} }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <ConfirmDialog
        open={open}
        title="Clear it?"
        description="This cannot be undone."
        confirmLabel="Yes, clear it"
        onConfirm={() => {
          onConfirm();
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

const opener = () => screen.getByRole("button", { name: "Open" });
const dialog = () => screen.queryByRole("alertdialog");
const cancel = () => screen.getByRole("button", { name: "Cancel" });
const confirm = () => screen.getByRole("button", { name: "Yes, clear it" });

describe("ConfirmDialog", () => {
  it("renders nothing while closed", () => {
    render(<Harness />);
    expect(dialog()).toBeNull();
  });

  it("is a labelled, described, modal alert dialog", () => {
    render(<Harness />);
    fireEvent.click(opener());

    const box = screen.getByRole("alertdialog", { name: "Clear it?" });
    expect(box.getAttribute("aria-modal")).toBe("true");
    expect(box.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("This cannot be undone.")).toBeTruthy();
  });

  it("starts with focus on Cancel, the safe choice", () => {
    render(<Harness />);
    fireEvent.click(opener());
    expect(document.activeElement).toBe(cancel());
  });

  it("closes on Escape and returns focus to the button that opened it", () => {
    render(<Harness />);
    opener().focus();
    fireEvent.click(opener());

    fireEvent.keyDown(cancel(), { key: "Escape" });

    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it("closes on Cancel without confirming, and returns focus", () => {
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);
    opener().focus();
    fireEvent.click(opener());

    fireEvent.click(cancel());

    expect(dialog()).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(opener());
  });

  it("confirms once, and leaves focus for the caller to place", () => {
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);
    opener().focus();
    fireEvent.click(opener());

    fireEvent.click(confirm());

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(dialog()).toBeNull();
    expect(document.activeElement).not.toBe(opener());
  });

  it("keeps Tab inside the dialog", () => {
    render(<Harness />);
    fireEvent.click(opener());

    confirm().focus();
    fireEvent.keyDown(confirm(), { key: "Tab" });
    expect(document.activeElement).toBe(cancel());

    cancel().focus();
    fireEvent.keyDown(cancel(), { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(confirm());
  });

  it("cancels when the backdrop is clicked, but not when the box is", () => {
    render(<Harness />);
    fireEvent.click(opener());

    fireEvent.click(screen.getByRole("alertdialog"));
    expect(dialog()).not.toBeNull();

    fireEvent.click(screen.getByRole("alertdialog").parentElement as HTMLElement);
    expect(dialog()).toBeNull();
  });
});