export function ShoreGuidance() {
  return (
    <div className="max-w-prose space-y-4 font-text text-base text-black">
      <p>
        Watch from shore, a pier, or a park railing. Do not launch a boat, kayak, paddleboard, or drone to get closer,
        and never chase or follow an animal. NOAA asks people to stay at least 100 yards from whales and 50 yards from
        dolphins, porpoises, seals, and sea turtles; federal law requires 500 yards from North Atlantic right whales.{" "}
        <a
          className="text-ocean-600 underline hover:text-gray-600"
          href="https://www.fisheries.noaa.gov/topic/marine-life-viewing-guidelines"
          rel="noreferrer"
          target="_blank"
        >
          NOAA viewing guidelines <span className="font-mono">→</span>
        </a>
      </p>
      <p>
        A seal resting on a beach is usually healthy. Keep people and dogs at least 50 yards back and let it rest. If an animal is
        stranded, injured, or entangled, do not touch, feed, or push it back into the water. Report it to the{" "}
        <strong>New York Marine Rescue Center hotline</strong> at{" "}
        <a className="font-mono text-ocean-600 underline hover:text-gray-600" href="tel:+16313699829">
          631-369-9829
        </a>
        .
      </p>
    </div>
  );
}
