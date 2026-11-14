import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

/* A history-API router for four routes. Query strings carry filter state so views are shareable. */

export type Route =
  | { name: "home"; query: URLSearchParams }
  | { name: "event"; id: string }
  | { name: "place"; id: string }
  | { name: "sources" }
  | { name: "not-found" };

function parse(location: Location): Route {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { name: "home", query: new URLSearchParams(location.search) };
  if (path === "/sources") return { name: "sources" };
  const match = /^\/(event|place)\/([a-z0-9-]+)$/.exec(path);
  if (match?.[1] === "event" && match[2]) return { name: "event", id: match[2] };
  if (match?.[1] === "place" && match[2]) return { name: "place", id: match[2] };
  return { name: "not-found" };
}

const listeners = new Set<() => void>();
let current = typeof window === "undefined" ? ({ name: "not-found" } as Route) : parse(window.location);
let currentHref = typeof window === "undefined" ? "" : window.location.href;

function refresh() {
  if (window.location.href === currentHref) return;
  currentHref = window.location.href;
  current = parse(window.location);
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") window.addEventListener("popstate", refresh);

export function navigate(href: string, options: { replace?: boolean; keepScroll?: boolean } = {}) {
  if (options.replace) window.history.replaceState(null, "", href);
  else window.history.pushState(null, "", href);
  refresh();
  if (options.keepScroll) return;
  const hash = new URL(href, window.location.href).hash.slice(1);
  /* Wait a frame so the new route has rendered its target before scrolling to it. */
  requestAnimationFrame(() => {
    const target = hash ? document.getElementById(hash) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  });
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current
  );
}

export function Link({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  function handle(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href);
  }
  return <a href={href} onClick={handle} {...props} />;
}
