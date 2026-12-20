"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import HeaderSearch from "./HeaderSearch";
import LogoutButton from "./LogoutButton";

type NavLink = { href: string; label: string; match?: string };

const LINKS: NavLink[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/discover", label: "Discover" },
  { href: "/collection", label: "My Collection" },
  { href: "/history", label: "History" },
  { href: "/settings/account", label: "Settings", match: "/settings" },
];

function isActive(pathname: string, link: NavLink) {
  const base = link.match ?? link.href;
  return pathname === base || pathname.startsWith(`${base}/`);
}

export default function AppHeader({ userName }: { userName: string }) {
  const pathname = usePathname();
  // The menu is "open for" one pathname, so navigating anywhere (including the
  // browser Back button) closes it without needing an effect to reset state.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = () => setOpenFor(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenFor(null);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {open && (
        <div
          aria-hidden
          onClick={close}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <header className="sticky top-0 z-40 border-b border-neutral-800 bg-neutral-950">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-3">
          <Link href="/dashboard" className="font-semibold text-amber-500">
            WatchVault
          </Link>

          {/* Desktop */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-4 text-sm lg:flex"
          >
            {LINKS.map((l) => {
              const active = isActive(pathname, l);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "font-medium text-amber-400"
                      : "text-neutral-300 hover:text-white"
                  }
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-4 lg:flex">
            <HeaderSearch className="w-56" />
            <span className="hidden max-w-40 truncate text-sm text-neutral-400 xl:inline">
              {userName}
            </span>
            <LogoutButton />
          </div>

          {/* Mobile hamburger */}
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenFor(open ? null : pathname)}
            className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded border border-neutral-700 hover:border-neutral-400 lg:hidden"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu panel */}
        <div
          id="mobile-menu"
          hidden={!open}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) close(); // tapped a link
          }}
          onSubmit={close} // submitted the search form
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-neutral-800 bg-neutral-950 lg:hidden"
        >
          <div className="mx-auto max-w-6xl space-y-4 p-3">
            <HeaderSearch className="w-full" />

            <nav aria-label="Main">
              <ul className="space-y-1">
                {LINKS.map((l) => {
                  const active = isActive(pathname, l);
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded px-3 py-3 text-base ${
                          active
                            ? "bg-amber-500/10 font-medium text-amber-400"
                            : "text-neutral-200 hover:bg-neutral-900"
                        }`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center justify-between gap-3 border-t border-neutral-800 pt-4">
              <span className="min-w-0 truncate text-sm text-neutral-400">
                {userName}
              </span>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
