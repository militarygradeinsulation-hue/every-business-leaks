import { quickFixes } from "./content";

export const subjects = [
  "Business question",
  "Margin Leak Audit",
  "Founding contractor application",
  "Free Leak Scan",
  "Custom contract work",
  ...quickFixes.flatMap((group) => group.items.map((item) => item[0])),
] as const;
