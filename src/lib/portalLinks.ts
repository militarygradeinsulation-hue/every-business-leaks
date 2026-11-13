/** Aetheris links are shown only by the server-rendered protected portal.
 * Each destination enforces its own authentication and authorization.
 */
export const AETHERIS_ORIGIN = "https://aetheris.technology";

export const PORTAL_LINKS = [
  { id: "owner", kind: "login", title: "Owner / Admin", subtitle: "Secure owner dashboard", details: "Open the existing Aetheris owner login. Your tools and data remain on Aetheris.", href: AETHERIS_ORIGIN + "/admin/login", label: "Owner login" },
  { id: "rep", kind: "login", title: "Rep / Partner", subtitle: "Team workspace", details: "Use your existing Aetheris sales access to open leads, tools, and reports.", href: AETHERIS_ORIGIN + "/portal", label: "Team portal login" },
  { id: "customer", kind: "login", title: "Client Account", subtitle: "Account and subscriptions", details: "Use the existing client sign-in to manage your account.", href: AETHERIS_ORIGIN + "/login?returnTo=%2Fmy-subscription", label: "Client login" },
  { id: "command", kind: "quick", title: "Aetheris Command", subtitle: "Command center", details: "Quick access to the Aetheris Command workspace.", href: "https://aetheriscommand.lovable.app/command", label: "Open Command" },
  { id: "forensic", kind: "quick", title: "Forensic AI", subtitle: "Intelligence tools", details: "Quick access to the Forensic AI platform.", href: "https://forensicai.technology", label: "Open Forensic AI" },
] as const;
