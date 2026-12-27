import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";
import { STORE } from "./lib/site.mjs";

export default (phase) => ({
  // Pages ending in .local.jsx (the editor) only exist in `npm run dev`. They
  // are never built, so they can't end up on the live site.
  pageExtensions:
    phase === PHASE_DEVELOPMENT_SERVER ? ["js", "local.jsx"] : ["js"],
  reactStrictMode: true,
  // Only needed when the site is served from a subfolder.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  // Project addresses from the old site, with or without .html
  redirects: () => [
    {
      source: "/things/done/:old(\\d{2}-\\d{2}-\\d{4}(?:\\.html)?)",
      destination: "/",
      permanent: true,
    },
    // Pictures used to be part of the site; this keeps links to them working.
    ...(phase === PHASE_DEVELOPMENT_SERVER
      ? []
      : [
          {
            source: "/images/:name",
            destination: `${STORE}/images/:name`,
            permanent: false,
          },
        ]),
  ],
  rewrites: () =>
    phase === PHASE_DEVELOPMENT_SERVER
      ? [{ source: "/images/:name", destination: "/api/picture?name=:name" }]
      : [],
});
