"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Search, X } from "lucide-react";
import { ICON_SIZE } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

const RECENT_KEY = "sagar777:recent-searches";
const MAX_RECENT = 5;

const suggestedCategories = [
  { label: "New Arrivals", href: "/collections/new-arrivals" },
  { label: "Sarees", href: "/collections/sarees" },
  { label: "Suits", href: "/collections/suits" },
  { label: "Lehengas", href: "/collections/lehengas" },
  { label: "Anarkalis", href: "/collections/anarkalis" },
  { label: "Sale", href: "/collections/sale" },
];

function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveRecent(query: string) {
  if (typeof window === "undefined" || !query.trim()) return;
  const next = [query.trim(), ...readRecent().filter((q) => q !== query.trim())].slice(
    0,
    MAX_RECENT
  );
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // localStorage unavailable (private mode, etc.) — recent search
    // history is a convenience, not a requirement, so fail silently.
  }
}

/**
 * Search overlay: real search only. Submitting the form navigates to
 * the existing `/search` route (same GET query the standalone search
 * page already handles), so results always come from the real
 * catalog query — nothing here is mocked. "Recent searches" is
 * genuine per-browser history via localStorage, written only when a
 * person actually searches from this UI; there's no "Popular
 * searches" section because the app has no analytics backing that.
 */
export function SearchOverlay({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [recent, setRecent] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-[1px] data-[state=open]:[animation:sagar-overlay-in_200ms_ease-out] data-[state=closed]:[animation:sagar-overlay-out_150ms_ease-in]" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-0 top-0 z-50 max-h-[85vh] overflow-y-auto bg-shell border-b border-ink/10",
            "data-[state=open]:[animation:sagar-panel-in-top_220ms_ease-out]",
            "data-[state=closed]:[animation:sagar-panel-out-top_150ms_ease-in]"
          )}
          aria-label="Search"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            setRecent(readRecent());
            formRef.current?.querySelector("input")?.focus();
          }}
        >
          <div className="mx-auto max-w-3xl px-5 md:px-8 py-10 md:py-14">
            <div className="flex items-start justify-between gap-4 mb-8">
              <Dialog.Title className="font-[family-name:var(--font-display)] text-2xl md:text-3xl text-ink">
                Search
              </Dialog.Title>
              <Dialog.Close
                aria-label="Close search"
                className="p-2 -mr-2 -mt-1 text-ink-soft hover:text-wine-600 transition-colors"
              >
                <X size={ICON_SIZE.xl} />
              </Dialog.Close>
            </div>

            <form
              ref={formRef}
              action="/search"
              method="GET"
              onSubmit={() => saveRecent(query)}
              className="relative mb-10"
            >
              <Search
                size={ICON_SIZE.lg}
                className="absolute left-0 top-1/2 -translate-y-1/2 text-ink-soft"
              />
              <input
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sarees, lehengas, fabric, color…"
                autoComplete="off"
                className="w-full border-b border-ink/20 bg-transparent pl-8 pr-2 py-3 text-lg md:text-xl text-ink placeholder:text-ink-soft/50 focus:outline-none focus:border-wine-600 transition-colors"
              />
            </form>

            {recent.length > 0 && (
              <div className="mb-8">
                <p className="sagar-eyebrow mb-3">Recent Searches</p>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {recent.map((term) => (
                    <Link
                      key={term}
                      href={`/search?q=${encodeURIComponent(term)}`}
                      onClick={() => onOpenChange(false)}
                      className="text-sm text-ink-soft hover:text-wine-600 transition-colors"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="sagar-eyebrow mb-3">Shop by Category</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {suggestedCategories.map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    onClick={() => onOpenChange(false)}
                    className="text-sm text-ink hover:text-wine-600 transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
