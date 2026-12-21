import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/montserrat/wght-italic.css";
import "./styles/base.css";
import "./styles/chrome.css";
import "./styles/home.css";
import "./styles/pages.css";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./routes";
import { demoCounts } from "./lib/demoCounts";

const router = createBrowserRouter(routes);
const container = document.getElementById("root")!;
const html = document.documentElement;
const prerendered = html.dataset.prerendered;
const path = location.pathname.replace(/\/+$/, "") || "/";

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

// Hydrate only when the static HTML describes exactly this URL; otherwise render fresh.
const matches = prerendered === path && !location.search && !(history.state && history.state.usr);
if (matches && container.firstElementChild) {
  hydrateRoot(container, app);
} else {
  container.textContent = "";
  createRoot(container).render(app);
}
html.removeAttribute("data-pending");

// Demo-only, in-memory counters for discovery sessions (no personal data).
(window as unknown as { gemcc3DemoCounts: typeof demoCounts }).gemcc3DemoCounts = demoCounts;
