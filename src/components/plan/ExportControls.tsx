"use client";

import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/buttonStyles";

/**
 * Printing is the export: the browser's print window can also "Save as PDF".
 * While printing, the page title becomes the file name, so a saved PDF gets a sensible name.
 */
export function ExportControls({ fileName }: { fileName: string }) {
  useEffect(() => {
    let savedTitle = "";

    const beforePrint = (): void => {
      savedTitle = document.title;
      document.title = fileName;
    };
    const afterPrint = (): void => {
      if (savedTitle) document.title = savedTitle;
    };

    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [fileName]);

  return (
    <section aria-labelledby="export-title" className="print:hidden">
      <h2 id="export-title" className="text-2xl font-semibold">
        Print or save as PDF
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        Your plan prints on a plain white page, with the links written out. In the print window, choose
        &ldquo;Save as PDF&rdquo; as the destination to keep a copy. Nothing is uploaded.
      </p>
      <button
        type="button"
        onClick={() => window.print()}
        className={`${buttonClasses("primary")} mt-4 cursor-pointer`}
      >
        Print or save as PDF
      </button>
    </section>
  );
}