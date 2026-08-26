"use client";

import { useEffect } from "react";

const CONFIRM_MESSAGE = "You have unsaved changes. Leave without saving?";

/**
 * Warns before the admin loses unsaved form input — both for
 * browser-level navigation (refresh, close tab, typed URL) via
 * `beforeunload`, and for in-app navigation (any <Link>/<a> on the
 * page, e.g. "Back to products") via a capture-phase click listener
 * that runs before Next's own Link handler.
 *
 * Deliberately page-wide rather than scoped to the form itself: an
 * admin editing the product form shouldn't be able to lose their
 * input by clicking the sidebar or a breadcrumb either, and this
 * approach needs no changes to those links themselves.
 */
export function useUnsavedChangesGuard(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Legacy requirement for the confirmation prompt to show in
      // some browsers; the actual text is browser-controlled.
      event.returnValue = "";
    };

    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest(
        "a[href]"
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      // Let new-tab, modified, external, and same-page clicks through
      // untouched — only guard actual same-tab navigation away.
      if (
        anchor.target === "_blank" ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        anchor.origin !== window.location.origin ||
        anchor.href === window.location.href
      ) {
        return;
      }

      if (!window.confirm(CONFIRM_MESSAGE)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      // If confirmed, do nothing further — Next's own Link click
      // handler (registered on the same element) runs normally.
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    // Capture phase so this runs before Next's Link onClick handler.
    document.addEventListener("click", handleClick, true);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isDirty]);
}
