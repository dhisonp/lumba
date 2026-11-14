import { useSyncExternalStore } from "react";
import type { ObservationsResponse } from "../../worker/api";
import type { ObservationFeed } from "./waterCheck";

/* One request per page load, shared by every view. Failure is a state, not an exception. */

let feed: ObservationFeed = { state: "loading" };
let fetchedAt: string | null = null;
let started = false;
const listeners = new Set<() => void>();

function set(next: ObservationFeed) {
  feed = next;
  listeners.forEach((l) => l());
}

async function load() {
  try {
    const response = await fetch("/api/observations");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = (await response.json()) as ObservationsResponse;
    fetchedAt = body.fetchedAt;
    set(
      body.status === "ok"
        ? { state: "ok", observations: body.observations, windowDays: body.windowDays }
        : { state: "unavailable", reason: body.reason }
    );
  } catch (error) {
    set({ state: "unavailable", reason: error instanceof Error ? error.message : "network error" });
  }
}

function subscribe(listener: () => void) {
  if (!started) {
    started = true;
    void load();
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useObservations(): ObservationFeed {
  return useSyncExternalStore(subscribe, () => feed);
}

export function observationsFetchedAt(): string | null {
  return fetchedAt;
}
