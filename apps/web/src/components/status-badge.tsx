import { cn } from "@/lib/utils";

export function StatusBadge({ value }: { value?: string | null }) {
  const normalized = (value || "UNKNOWN").toUpperCase();
  const style =
    normalized === "OPEN" || normalized === "FAILED" || normalized === "HIGH" || normalized === "CRITICAL"
      ? "badge-red"
      : normalized === "RESOLVED" || normalized === "SUCCEEDED" || normalized === "DELIVERED"
      ? "badge-green"
      : normalized === "PENDING" || normalized === "MEDIUM" || normalized === "CONFIRMED"
      ? "badge-amber"
      : "badge-blue";
  return <span className={cn("badge", style)}>{normalized.replaceAll("_", " ")}</span>;
}