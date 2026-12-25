// Static export: `npm run build` writes plain HTML to out/.
// NEXT_PUBLIC_BASE_PATH is only needed when the site is served from a
// subfolder, such as <user>.github.io/v4portfolioforchris.
export default {
  output: "export",
  reactStrictMode: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
};
