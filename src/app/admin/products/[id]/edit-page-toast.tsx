"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { InlineNotice } from "@/components/admin/inline-notice";

const messages: Record<string, string> = {
  created: "Product created. Add variants and photos below.",
  duplicated: "Duplicated as a draft. Review the details, variants, and photos before activating it.",
};

export function EditPageToast({ toast }: { toast?: string }) {
  const [visible, setVisible] = useState(Boolean(toast && messages[toast]));
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!toast || !messages[toast]) return;
    // Strip the query param so a refresh doesn't re-show the toast.
    router.replace(pathname, { scroll: false });
    const timer = setTimeout(() => setVisible(false), 6000);

    // Fresh off product creation, the admin's next actual step is
    // adding variants — bring that section into view instead of
    // leaving them at the top of a form they just submitted.
    if (toast === "created" || toast === "duplicated") {
      const scrollTimer = setTimeout(() => {
        document.getElementById("variants-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
      return () => {
        clearTimeout(timer);
        clearTimeout(scrollTimer);
      };
    }

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!toast || !messages[toast] || !visible) return null;

  return (
    <div className="mb-6">
      <InlineNotice tone="success">{messages[toast]}</InlineNotice>
    </div>
  );
}
