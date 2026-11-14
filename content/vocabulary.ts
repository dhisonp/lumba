/* Closed vocabularies shared by the schema (build time) and the app (runtime). No zod here. */

export const areaIds = [
  "hudson-west-side",
  "harbor",
  "rockaway-jamaica-bay",
  "li-south-shore",
  "li-sound",
  "ny-bight",
] as const;

export const animalGroups = [
  "whale",
  "dolphin",
  "porpoise",
  "seal",
  "shark",
  "ray",
  "turtle",
  "other",
] as const;

export const eventKinds = [
  "sighting",
  "stranding",
  "rescue",
  "incident",
  "research",
  "conservation",
  "advisory",
  "acoustic",
] as const;

export const evidenceKinds = [
  "photo-video",
  "visual-report",
  "acoustic-detection",
  "stranding-response",
  "official-notice",
  "research-study",
  "news-report",
] as const;
