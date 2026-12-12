import type { Category } from "../api/types";

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "CONCERT", label: "Concert" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "SPORTS", label: "Sports" },
  { value: "THEATRE", label: "Theatre" },
];

export function categoryLabel(category: Category): string {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}