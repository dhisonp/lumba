import { useState } from "react";
import { areas } from "../lib/catalog";
import { navigate } from "../lib/router";
import { Button } from "./ui/Button";

/* Location is read only on request, compared on this device, and never sent anywhere. */
export function NearestPlace() {
  const [state, setState] = useState<"idle" | "locating" | "denied" | "far">("idle");

  function locate() {
    if (!("geolocation" in navigator)) return setState("denied");
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const rank = areas
          .map((a) => ({ a, d: Math.hypot(a.center[0] - coords.latitude, (a.center[1] - coords.longitude) * 0.76) }))
          .sort((x, y) => x.d - y.d);
        const nearest = rank[0];
        if (!nearest || nearest.d > 1) return setState("far");
        navigate(`/place/${nearest.a.id}`);
      },
      () => setState("denied"),
      { maximumAge: 300_000, timeout: 10_000 }
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button variant="secondary" onClick={locate} disabled={state === "locating"}>
        {state === "locating" ? "Locating…" : "Nearest to me"}
      </Button>
      <span className="font-text text-sm text-gray-600" aria-live="polite">
        {state === "denied" && "Location unavailable. Pick a waterfront above."}
        {state === "far" && "You seem to be outside NYC waters. Pick a waterfront above."}
        {state === "idle" && "Uses your location once, on this device only."}
      </span>
    </div>
  );
}
