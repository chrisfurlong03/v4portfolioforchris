export const SITE_URL = "https://chrisfurlong.work";
export const EMAIL = "contact@chrisfurlong.work";
export const GITHUB = "https://github.com/chrisfurlong03";
export const LINKEDIN = "https://www.linkedin.com/in/chris-furlong-a6b59a155/";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// The public Vercel Blob store with the site's text and pictures.
export const STORE = "https://iy8gb7wiyqk2qkaq.public.blob.vercel-storage.com";

// Pictures are written as /images/name.png everywhere and come from Blob. In
// `npm run dev` they go through editor/picture.js, which also has the ones that
// were added to a draft and not published yet.
//
// next/link adds the base path by itself; plain <img> tags need this.
export const asset = (path) =>
  path.startsWith("/images/") && process.env.NODE_ENV !== "development"
    ? `${STORE}${path}`
    : path.startsWith("/")
      ? `${BASE_PATH}${path}`
      : path;
