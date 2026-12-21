import type { RouteObject } from "react-router";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { PropertiesPage } from "./pages/PropertiesPage";
import { PropertyPage } from "./pages/PropertyPage";
import { OwnersPage } from "./pages/OwnersPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { bySlug, properties } from "./lib/properties";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "properties", element: <PropertiesPage /> },
      { path: "properties/:slug", element: <PropertyPage /> },
      { path: "owners", element: <OwnersPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

/** Paths written as static HTML at build time, so the finished page exists without scripts. */
export const prerenderPaths = [
  "/",
  "/properties",
  ...properties.map((p) => `/properties/${p.slug}`),
  "/owners",
  "/about",
  "/contact",
  "/404",
];

const suffix = "GEMCC3 Brokerage & Realty";

export function titleFor(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return `${suffix} · Cagayan de Oro`;
  if (path === "/properties") return `Properties in Cagayan de Oro · ${suffix}`;
  if (path.startsWith("/properties/")) {
    const p = bySlug(path.slice("/properties/".length));
    return p ? `${p.title}, ${p.area} · Sample listing · ${suffix}` : `Page not found · ${suffix}`;
  }
  if (path === "/owners") return `Sell or lease your property · ${suffix}`;
  if (path === "/about") return `Our team in Cagayan de Oro · ${suffix}`;
  if (path === "/contact") return `Contact · ${suffix}`;
  return `Page not found · ${suffix}`;
}
