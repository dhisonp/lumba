import { recencyLabel, type Recency } from "../lib/time";
import { Status } from "./ui/Status";

/* Only recent activity takes color; everything older recedes to gray. */
export function RecencyStatus({ recency }: { recency: Recency }) {
  return <Status tone={recency === "recent" ? "info" : "neutral"}>{recencyLabel[recency]}</Status>;
}
