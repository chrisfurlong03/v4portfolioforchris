// NEXT_PUBLIC_BASE_PATH is only needed when the site is served from a subfolder.
export default {
  reactStrictMode: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  // Project addresses from the old site, with or without .html
  redirects: () => [
    {
      source: "/things/done/:old(\\d{2}-\\d{2}-\\d{4}(?:\\.html)?)",
      destination: "/",
      permanent: true,
    },
  ],
};
