export const SITE_URL = "https://chrisfurlong.work";
export const EMAIL = "contact@chrisfurlong.work";
export const GITHUB = "https://github.com/chrisfurlong03";
export const LINKEDIN = "https://www.linkedin.com/in/chris-furlong-a6b59a155/";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// next/link adds the base path by itself; plain <img> tags need this.
export const asset = (path) =>
  path.startsWith("/") ? `${BASE_PATH}${path}` : path;
