import { Divider } from "./components/ui/Divider";
import { events, findArea, findEvent } from "./lib/catalog";
import { parseFilters } from "./lib/filters";
import { useNews } from "./lib/news";
import { Link, useRoute, type Route } from "./lib/router";
import { formatDate } from "./lib/time";
import { EventPage } from "./views/EventPage";
import { Home } from "./views/Home";
import { PlacePage } from "./views/PlacePage";
import { SourcesPage } from "./views/SourcesPage";
import { useEffect } from "react";

const newestAdded = events.reduce((max, e) => (e.addedOn > max ? e.addedOn : max), "");
const oldestYear = events.reduce((min, e) => (e.occurred.start < min ? e.occurred.start : min), "9999").slice(0, 4);

function titleOf(route: Route): string {
  if (route.name === "event") return findEvent(route.id)?.title ?? "Not found";
  if (route.name === "place") return findArea(route.id)?.name ?? "Not found";
  if (route.name === "sources") return "Sources and method";
  if (route.name === "not-found") return "Not found";
  return "NYC marine life";
}

export function App() {
  const route = useRoute();
  useEffect(() => {
    document.title = `${titleOf(route)} — Lumba`;
  }, [route]);

  return (
    <div className="mx-auto w-full max-w-doc border-y border-black bg-white sm:border-x">
      <Masthead compact={route.name !== "home"} />
      <main className="px-4 sm:px-6">
        <Page route={route} />
      </main>
      <Footer />
    </div>
  );
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <Home filters={parseFilters(route.query)} />;
    case "event": {
      const event = findEvent(route.id);
      return event ? <EventPage event={event} /> : <NotFound />;
    }
    case "place": {
      const area = findArea(route.id);
      return area ? <PlacePage area={area} /> : <NotFound />;
    }
    case "sources":
      return <SourcesPage />;
    case "not-found":
      return <NotFound />;
  }
}

function NotFound() {
  return (
    <div className="py-8">
      <h1 className="font-sans text-2xl font-bold">Not found</h1>
      <p className="mt-2 font-text text-sm">
        This page does not exist. Events keep their address once published.{" "}
        <Link href="/" className="text-ocean-600 underline hover:text-gray-600">
          Go to the latest events <span className="font-mono">→</span>
        </Link>
      </p>
    </div>
  );
}

function Masthead({ compact }: { compact: boolean }) {
  const news = useNews();
  const nav = [
    { href: "/#latest", label: "Latest" },
    { href: "/#places", label: "Places" },
    { href: "/#feed", label: "Feed" },
    { href: "/sources", label: "Sources" },
  ];
  return (
    <>
    <header className="sticky top-0 z-[1000] bg-white">
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6">
        <Link href="/" className="font-mono text-sm font-bold uppercase tracking-wide text-black hover:underline">
          Lumba
        </Link>
        <span className="font-mono text-xs text-gray-600">NYC marine log · no ads</span>
      </div>
      <nav aria-label="Sections" className="mt-3 border-y border-black">
        <ul className="flex">
          {nav.map((item) => (
            <li key={item.href} className="flex-1 border-r border-black last:border-r-0">
              <Link
                href={item.href}
                className="flex min-h-11 items-center justify-center font-mono text-xs uppercase tracking-wide text-black hover:bg-black hover:text-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
      {!compact && (
        <div className="px-4 pb-2 pt-8 sm:px-6 sm:pt-10">
          <h1 className="font-sans text-4xl font-bold tracking-tight text-black sm:text-6xl">What’s been seen in our waters</h1>
          <p className="mt-4 max-w-prose text-pretty font-text text-lg text-black">
            Whales, dolphins, seals, sharks and sea turtles around New York City — with real dates, honest locations, and
            links to the original reports.
          </p>
          <p className="mt-3 font-text text-sm text-gray-600">
            {events.length} curated events since {oldestYear}
            {news.state === "ok" && ` · ${news.items.length} headlines collected automatically`}
            {newestAdded && ` · curated through ${formatDate(newestAdded)}`}
          </p>
        </div>
      )}
    </>
  );
}

function Footer() {
  return (
    <footer className="px-4 pb-8 pt-4 sm:px-6">
      <Divider variant="strong" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-4">
        <p className="font-text text-sm text-black">
          An independent, curated archive. Not affiliated with any organization cited.
        </p>
        <p className="font-mono text-xs text-gray-600">
          Map © OpenStreetMap contributors · Observations © their iNaturalist authors
        </p>
      </div>
    </footer>
  );
}
