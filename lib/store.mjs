import { head, list } from "@vercel/blob";

const version = (etag) => (etag || "").replace(/^W\//, "");

// For up to a minute after a file is replaced, its address can still return the
// old text. head() knows the current version, so wait until the two agree.
export async function readStored(name) {
  const { url, etag } = await head(name);
  for (let attempt = 0; attempt < 45; attempt++) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not read ${name}: HTTP ${res.status}`);
    const text = await res.text();
    if (version(res.headers.get("etag")) === version(etag)) return text;
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`Blob is still serving an old copy of ${name}; try again`);
}

export async function listStored() {
  const { blobs } = await list();
  return blobs.map((blob) => blob.pathname);
}
