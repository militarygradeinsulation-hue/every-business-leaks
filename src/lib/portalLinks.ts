/** Aetheris owns every authentication flow and protected backend endpoint.
 * The public portfolio never receives, stores, or forwards login credentials.
 */
export const AETHERIS_ORIGIN = "https://aetheris.technology";
export const PORTAL_LINKS = [
  { id: "owner", title: "Owner / Admin", subtitle: "Secure owner dashboard", details: "Continue to the existing admin PIN login. Your dashboard, data, and permissions stay on Aetheris.", href: AETHERIS_ORIGIN + "/admin/login", label: "Owner login" },
  { id: "rep", title: "Rep / Partner", subtitle: "Live team workspace", details: "Use your Aetheris sales code to reach your leads, tools, forecast, and reports.", href: AETHERIS_ORIGIN + "/portal", label: "Team portal login" },
  { id: "customer", title: "Client Account", subtitle: "Account and subscriptions", details: "Sign in with your existing Aetheris email, password, or Google account.", href: AETHERIS_ORIGIN + "/login?returnTo=%2Fmy-subscription", label: "Client login" },
] as const;
