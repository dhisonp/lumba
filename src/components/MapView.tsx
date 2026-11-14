import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Observation } from "../../worker/api";
import { ageInDays, areas, type Area, type MarineEvent } from "../lib/catalog";
import { navigate } from "../lib/router";
import { today } from "../lib/today";
import { formatDate, formatRange, RECENT_DAYS } from "../lib/time";

interface MapViewProps {
  events: readonly MarineEvent[];
  observations: readonly Observation[];
  focus: Area | null;
}

const nycBounds = L.latLngBounds([40.45, -74.3], [41.1, -71.85]);

function squareIcon(label: string, recent: boolean, size: number): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div class="map-marker" data-recent="${recent}" style="width:${size}px;height:${size}px">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function eventPopup(event: MarineEvent): string {
  const { start, end, precision } = event.occurred;
  return `<strong>${escape(event.title)}</strong><br>${escape(formatRange(start, end, precision))}<br><a href="/event/${event.id}" data-internal>Details →</a>`;
}

/*
 * Two marker kinds keep location honesty visible: a small square sits on a landmark the sources
 * name; a numbered square sits at an area's center and stands for events known only to that area.
 */
export default function MapView({ events, observations, focus }: MapViewProps) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!container.current) return;
    const instance = L.map(container.current, { scrollWheelZoom: false, maxBounds: nycBounds.pad(0.5) });
    /* OSM's standard tiles: free with attribution for light use (operations.osmfoundation.org/policies/tiles). */
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(instance);
    instance.fitBounds(nycBounds);
    layer.current = L.layerGroup().addTo(instance);
    map.current = instance;

    /* Popup links are plain HTML; route them through the app instead of reloading the page. */
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-internal]");
      if (!anchor) return;
      e.preventDefault();
      navigate(anchor.getAttribute("href") ?? "/");
    };
    container.current.addEventListener("click", onClick);
    const node = container.current;
    return () => {
      node.removeEventListener("click", onClick);
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    const group = layer.current;
    if (!instance || !group) return;
    group.clearLayers();

    for (const area of areas) {
      for (const [south, west, north, east] of area.bounds) {
        L.rectangle(
          [
            [south, west],
            [north, east],
          ],
          {
            color: "#000000",
            weight: focus?.id === area.id ? 2 : 1,
            opacity: focus && focus.id !== area.id ? 0.25 : 0.6,
            dashArray: "4 4",
            fill: false,
            interactive: false,
          }
        ).addTo(group);
      }

      const approximate = events.filter((e) => e.area === area.id && e.place.precision === "area");
      if (approximate.length === 0) continue;
      const recent = approximate.some((e) => ageInDays(e, today) <= RECENT_DAYS);
      const list = approximate
        .slice(0, 6)
        .map((e) => `<li><a href="/event/${e.id}" data-internal>${escape(e.title)}</a></li>`)
        .join("");
      const more = approximate.length > 6 ? `<br><a href="/place/${area.id}" data-internal>All ${approximate.length} →</a>` : "";
      L.marker(area.center, { icon: squareIcon(String(approximate.length), recent, 24), title: `${area.name}: ${approximate.length} events, approximate area`, keyboard: true })
        .bindPopup(`<strong>${escape(area.name)}</strong><br>${approximate.length} event(s), location known only to this area<ul style="margin:4px 0 0;padding-left:14px">${list}</ul>${more}`)
        .addTo(group);
    }

    for (const event of events) {
      if (event.place.precision !== "named-place") continue;
      const recent = ageInDays(event, today) <= RECENT_DAYS;
      L.marker(event.place.point, { icon: squareIcon("", recent, 12), title: event.title, keyboard: true })
        .bindPopup(`${eventPopup(event)}<br><span>Plotted at ${escape(event.place.label)}</span>`)
        .addTo(group);
    }

    for (const o of observations) {
      L.circleMarker(o.point, { radius: 5, color: "#525252", weight: 1, fillOpacity: 0 })
        .bindPopup(
          `<strong>${escape(o.commonName ?? o.scientificName)}</strong><br>${escape(formatDate(o.observedOn))} · iNaturalist<br><a href="${escape(o.url)}" target="_blank" rel="noreferrer">Observation →</a>`
        )
        .addTo(group);
    }

    if (focus) {
      const bounds = L.latLngBounds(focus.bounds.flatMap(([s, w, n, e]) => [L.latLng(s, w), L.latLng(n, e)]));
      instance.fitBounds(bounds);
    }
  }, [events, observations, focus]);

  return (
    <div>
      <div ref={container} className="h-[22rem] w-full sm:h-[28rem]" role="region" aria-label="Map of documented events" />
      <p className="border-t border-black px-4 py-3 font-mono text-xs text-gray-600">
        <span aria-hidden="true">■</span> event at a named place · <span aria-hidden="true">▢</span>
        <span className="sr-only">numbered square:</span> events known only to an area (dashed) ·{" "}
        <span aria-hidden="true">○</span> iNaturalist observation · black = past {RECENT_DAYS} days
      </p>
    </div>
  );
}
