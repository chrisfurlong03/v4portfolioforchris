// Drafts, publishing and version history. Used by the editor (/edit) and by
// scripts/content.mjs, and never by the public site.
//
// On this computer, in content/ (git ignores it):
//   experience.json, projects/*.md   what is on the site
//   drafts/                          drafts, laid out the same way
//   drafts/images/                   pictures that are not published yet
// In Blob, next to the files the site reads:
//   images/index.json                every picture in images/
//   versions/index.json              every version, and which one is current
//   versions/projects/<name>_<UTC date and time>.md
//   versions/experience_<UTC date and time>.json
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import matter from "gray-matter";

const LOCAL = path.join(process.cwd(), "content");
const DRAFTS = path.join(LOCAL, "drafts");
const PROJECTS = "projects.json";
const HISTORY = "versions/index.json";
const PICTURES = "images/index.json";
export const EXPERIENCE = "experience.json";

const slugOf = (name) =>
  name.match(/^projects\/([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/)?.[1];
export const nameOf = (slug) => `projects/${slug}.md`;

function checkName(name) {
  if (name !== EXPERIENCE && !slugOf(String(name)))
    throw new Error(
      "The address can only use lowercase letters, numbers and single hyphens.",
    );
}

// ---- Reading and writing one entry ----------------------------------------

const FIELDS = "order title summary meta img color external links".split(" ");
const isEmpty = (value) =>
  value === undefined || value === null || value === "" || value.length === 0;

// A project is { data, body }; the experience page is { data }.
export function parse(name, text) {
  if (name === EXPERIENCE) return { data: JSON.parse(text) };
  const { data, content } = matter(text, {});
  return { data, body: content.trim() };
}

export function serialize(name, { data, body = "" }) {
  if (name === EXPERIENCE) return `${JSON.stringify(data, null, 2)}\n`;
  const keys = [...new Set([...FIELDS, ...Object.keys(data)])];
  const kept = keys.filter((key) => !isEmpty(data[key]));
  return matter.stringify(
    { content: body.trim() ? `\n${body.trim()}\n` : "" },
    Object.fromEntries(kept.map((key) => [key, data[key]])),
    { lineWidth: -1 },
  );
}

// The same for two files that say the same thing with different formatting.
const fingerprint = (name, text) =>
  crypto
    .createHash("sha256")
    .update(serialize(name, parse(name, text)))
    .digest("hex");

const readFile = (file) =>
  fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;

function writeFile(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

const localFile = (name) => path.join(LOCAL, name);
const draftFile = (name) => path.join(DRAFTS, name);

const slugsIn = (folder) =>
  fs.existsSync(path.join(folder, "projects"))
    ? fs
        .readdirSync(path.join(folder, "projects"))
        .filter((file) => file.endsWith(".md"))
        .map((file) => file.slice(0, -3))
    : [];
export const localSlugs = () => slugsIn(LOCAL);

// ---- Blob -----------------------------------------------------------------

const version = (etag) => (etag || "").replace(/^W\//, "");
const seen = new Map();

// For up to a minute after a file is replaced, its address can still return the
// old text. head() knows the current version, so wait until the two agree, or
// use the copy we already have. Returns null when there is no such file.
async function readStored(name) {
  let info;
  try {
    info = await head(name);
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
  const etag = version(info.etag);
  const found = (text) => ({ text, uploadedAt: new Date(info.uploadedAt) });
  if (seen.get(name)?.etag === etag) return found(seen.get(name).text);
  for (let attempt = 0; attempt < 45; attempt++) {
    const res = await fetch(info.url);
    const text = await res.text();
    if (res.ok && version(res.headers.get("etag")) === etag) {
      seen.set(name, { etag, text });
      return found(text);
    }
    if (!res.ok && res.status !== 404)
      throw new Error(`Could not read ${name}: HTTP ${res.status}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`Blob is still serving an old copy of ${name}; try again`);
}

async function store(name, text) {
  const { etag } = await put(name, text, {
    access: "public",
    allowOverwrite: true,
    contentType: name.endsWith(".json")
      ? "application/json"
      : "text/markdown; charset=utf-8",
  });
  seen.set(name, { etag: version(etag), text });
}

const readJson = async (name, fallback) => {
  const stored = await readStored(name);
  return stored ? JSON.parse(stored.text) : fallback;
};

export const liveSlugs = () => readJson(PROJECTS, []);
const readHistory = () => readJson(HISTORY, { entries: {} });
const storeHistory = (history) =>
  store(
    HISTORY,
    JSON.stringify({ ...history, updatedAt: new Date() }, null, 2),
  );

// One change at a time, so two quick clicks can't overwrite each other's index.
let queue = Promise.resolve();
const oneAtATime = (task) => {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
};

// ---- Pictures -------------------------------------------------------------

const DRAFT_PICTURES = path.join(DRAFTS, "images");
const MAX_PICTURE = 5 * 1024 * 1024;
export const PICTURE_TYPES = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
};
const typeOf = (name) => PICTURE_TYPES[path.extname(name).toLowerCase()];
const hashOf = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");

const readPictures = () => readJson(PICTURES, []);
const draftPictures = () =>
  fs.existsSync(DRAFT_PICTURES)
    ? fs.readdirSync(DRAFT_PICTURES).filter(typeOf)
    : [];

const pictureList = (stored) =>
  [...new Set([...stored.map(({ name }) => name), ...draftPictures()])]
    .sort()
    .map((name) => `/images/${name}`);

export function readDraftPicture(name) {
  if (!draftPictures().includes(name)) return null;
  return {
    type: typeOf(name),
    bytes: fs.readFileSync(path.join(DRAFT_PICTURES, name)),
  };
}

// Keeps a new picture on this computer until something that uses it is
// published. Pictures are never replaced, so old versions keep looking the way
// they did: a different picture with a name that is taken gets a number.
export async function addPicture(filename, bytes) {
  const { name: base, ext } = path.parse(filename);
  if (!typeOf(filename))
    throw new Error("Use an SVG, PNG, JPG, GIF, WebP or AVIF picture.");
  if (!bytes.length) throw new Error("That file is empty.");
  if (bytes.length > MAX_PICTURE)
    throw new Error("That picture is over 5 MB. Make it smaller first.");
  const slug =
    base
      .normalize("NFD")
      .toLowerCase()
      .replace(/[\u0300-\u036f'’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "picture";
  const taken = new Map([
    ...(await readPictures()).map(({ name, hash }) => [name, hash]),
    ...draftPictures().map((name) => [
      name,
      hashOf(fs.readFileSync(path.join(DRAFT_PICTURES, name))),
    ]),
  ]);
  const hash = hashOf(bytes);
  for (const [name, other] of taken)
    if (other === hash) return `/images/${name}`;
  let name = slug + ext.toLowerCase();
  for (let n = 2; taken.has(name); n++)
    name = `${slug}-${n}${ext.toLowerCase()}`;
  writeFile(path.join(DRAFT_PICTURES, name), bytes);
  return `/images/${name}`;
}

// Moves the given pictures from drafts/images/ to Blob.
export async function uploadPictures(paths) {
  const waiting = draftPictures().filter((name) =>
    paths.includes(`/images/${name}`),
  );
  if (!waiting.length) return;
  const stored = await readPictures();
  for (const name of waiting) {
    const bytes = fs.readFileSync(path.join(DRAFT_PICTURES, name));
    const hash = hashOf(bytes);
    const existing = stored.find((picture) => picture.name === name);
    if (existing && existing.hash !== hash)
      throw new Error(
        `There is already a different ${name} online. Rename the new one.`,
      );
    if (existing) continue;
    await put(`images/${name}`, bytes, {
      access: "public",
      allowOverwrite: true,
      contentType: typeOf(name),
      cacheControlMaxAge: 365 * 24 * 60 * 60,
    });
    stored.push({ name, size: bytes.length, uploadedAt: new Date(), hash });
  }
  stored.sort((a, b) => a.name.localeCompare(b.name));
  await store(PICTURES, JSON.stringify(stored, null, 2));
  for (const name of waiting) fs.rmSync(path.join(DRAFT_PICTURES, name));
}

// ---- History --------------------------------------------------------------

async function archive(history, name, text, date) {
  const entry = (history.entries[name] ??= { current: null, versions: [] });
  const id = date.toISOString().replace(/[:.]/g, "-");
  const { ext, dir, name: base } = path.posix.parse(name);
  const file = path.posix.join("versions", dir, `${base}_${id}${ext}`);
  await store(file, text);
  entry.versions.unshift({
    id,
    publishedAt: date.toISOString(),
    file,
    title: parse(name, text).data.title ?? "Experience",
    fingerprint: fingerprint(name, text),
  });
  entry.versions.sort((a, b) => b.id.localeCompare(a.id));
  entry.current = id;
}

// Text that reached the site some other way (before there was a history, or
// through the Vercel dashboard) is archived before anything replaces it.
async function archiveLive(history, name) {
  const live = await readStored(name);
  if (!live) return false;
  const print = fingerprint(name, live.text);
  if (history.entries[name]?.versions.some((v) => v.fingerprint === print))
    return false;
  await archive(history, name, live.text, live.uploadedAt);
  return true;
}

// Puts text in content/. If the file there has edits that were never published,
// they are kept next to it as a .bak file.
function replaceLocal(history, name, text) {
  const file = localFile(name);
  const old = readFile(file);
  if (old !== null && old !== text) {
    let known = false;
    try {
      const print = fingerprint(name, old);
      known =
        (text !== null && print === fingerprint(name, text)) ||
        history.entries[name]?.versions.some((v) => v.fingerprint === print);
    } catch {
      // Unreadable, so certainly not something that was published.
    }
    if (!known) fs.copyFileSync(file, `${file}.bak`);
  }
  if (text === null) fs.rmSync(file, { force: true });
  else writeFile(file, text);
}

// ---- Checks ---------------------------------------------------------------

const isLink = (url) => /^(https?:\/\/|mailto:|\/)\S+$/.test(url || "");
const usedPictures = ({ data, body = "" }) => [
  ...new Set([
    ...(data.img ? [data.img] : []),
    ...[...body.matchAll(/!\[[^\]]*\]\((\/[^\s)]+)/g)].map((match) => match[1]),
  ]),
];

// Reasons an entry can't be published yet. Drafts are allowed to have these.
export async function problems(name, entry) {
  const { data, body = "" } = entry;
  const found = [];
  if (name === EXPERIENCE) {
    for (const key of ["jobs", "education", "skills", "more"])
      if (!Array.isArray(data?.[key])) found.push(`"${key}" is missing.`);
    if (found.length) return found;
    for (const item of [...data.jobs, ...data.education])
      if (!item.title || !item.place || !item.dates)
        found.push("Every job and degree needs a title, place and dates.");
    if (data.skills.some((skill) => !skill.name || !skill.list))
      found.push("Every skill group needs a name and a list.");
    return [...new Set(found)];
  }
  if (!data.title) found.push("Add a title.");
  if (typeof data.order !== "number") found.push("Set the order to a number.");
  if (!/^#[0-9a-f]{6}$/i.test(data.color || ""))
    found.push("Pick a color, such as #bae6fd.");
  if (!data.img) found.push("Choose a thumbnail.");
  if (data.external && !/^https?:\/\/\S+$/.test(data.external))
    found.push("The outside link must start with https://");
  if (!data.external && !data.summary) found.push("Add a summary.");
  if (!data.external && !body.trim()) found.push("Write something.");
  if ((data.links || []).some(({ label, url }) => !label || !isLink(url)))
    found.push("Every link needs a label and a full address.");
  const available = pictureList(await readPictures());
  for (const picture of usedPictures(entry))
    if (picture.startsWith("/images/") && !available.includes(picture))
      found.push(`${picture} doesn't exist. Upload it first.`);
  return found;
}

// ---- What the editor and the scripts do -----------------------------------

export function saveDraft(name, entry) {
  checkName(name);
  writeFile(draftFile(name), serialize(name, entry));
}

export function discardDraft(name) {
  checkName(name);
  fs.rmSync(draftFile(name), { force: true });
}

// Returns false when this exact text is already on the site.
export const publish = (name, entry) =>
  oneAtATime(async () => {
    checkName(name);
    const wrong = await problems(name, entry);
    if (wrong.length) throw new Error(wrong.join(" "));
    if (name !== EXPERIENCE) await uploadPictures(usedPictures(entry));
    const text = serialize(name, entry);
    const slug = slugOf(name);
    const [history, slugs] = await Promise.all([readHistory(), liveSlugs()]);
    const listed = !slug || slugs.includes(slug);

    const caughtUp = await archiveLive(history, name);
    const known = history.entries[name];
    const current = known?.versions.find((v) => v.id === known.current);
    const live = await readStored(name);
    const same =
      listed &&
      live &&
      current?.fingerprint === fingerprint(name, text) &&
      fingerprint(name, live.text) === current.fingerprint;
    if (same) {
      if (caughtUp) await storeHistory(history);
    } else {
      // The archive copy goes first and the lists last, so a failure halfway
      // never loses a version or lists a project that isn't there.
      await archive(history, name, text, new Date());
      await store(name, text);
      if (!listed) await store(PROJECTS, JSON.stringify([...slugs, slug]));
      await storeHistory(history);
    }
    replaceLocal(history, name, text);
    discardDraft(name);
    return !same;
  });

// Takes a project off the site. Its versions stay, and its text becomes a draft.
export const unpublish = (name) =>
  oneAtATime(async () => {
    checkName(name);
    const slug = slugOf(name);
    if (!slug) throw new Error("The experience page can't be taken down.");
    const [history, slugs] = await Promise.all([readHistory(), liveSlugs()]);
    await archiveLive(history, name);
    await store(PROJECTS, JSON.stringify(slugs.filter((s) => s !== slug)));
    if (history.entries[name]) history.entries[name].current = null;
    await storeHistory(history);
    const text = readFile(localFile(name)) ?? (await readStored(name))?.text;
    if (text && !fs.existsSync(draftFile(name)))
      writeFile(draftFile(name), text);
    replaceLocal(history, name, null);
  });

export async function pull() {
  const history = await readHistory();
  const names = [EXPERIENCE, ...(await liveSlugs()).map(nameOf)];
  for (const name of names) {
    const stored = await readStored(name);
    if (!stored) throw new Error(`${name} is missing from Blob`);
    replaceLocal(history, name, stored.text);
  }
  return names;
}

// The text to start editing from: the draft, else content/, else the site,
// else the newest version.
export async function readEntry(name) {
  checkName(name);
  const text =
    readFile(draftFile(name)) ??
    readFile(localFile(name)) ??
    (await readStored(name))?.text;
  if (!text) throw new Error(`${name} was not found`);
  return parse(name, text);
}

export async function readVersion(name, id) {
  checkName(name);
  const found = (await readHistory()).entries[name]?.versions.find(
    (v) => v.id === id,
  );
  if (!found) throw new Error("That version was not found");
  return parse(name, (await readStored(found.file)).text);
}

export async function overview() {
  let history = { entries: {} };
  let slugs = localSlugs();
  let stored = [];
  let error = null;
  try {
    [history, slugs, stored] = await Promise.all([
      readHistory(),
      liveSlugs(),
      readPictures(),
    ]);
  } catch (reason) {
    error = `Can't reach Blob, so only drafts will work. ${reason.message}`;
  }
  const names = new Set([
    EXPERIENCE,
    ...[...slugs, ...localSlugs(), ...slugsIn(DRAFTS)].map(nameOf),
    ...Object.keys(history.entries),
  ]);
  const entries = [...names].map((name) => {
    const { current = null, versions = [] } = history.entries[name] ?? {};
    const local = readFile(localFile(name));
    const draft = readFile(draftFile(name));
    let data = {};
    let changed = false;
    try {
      const text = draft ?? local;
      if (text && name !== EXPERIENCE) data = parse(name, text).data;
      const now = versions.find((v) => v.id === current);
      changed =
        !!local && !!now && fingerprint(name, local) !== now.fingerprint;
    } catch {
      changed = true;
    }
    const slug = slugOf(name) ?? null;
    return {
      name,
      slug,
      title:
        name === EXPERIENCE
          ? "Experience page"
          : data.title || versions[0]?.title || slug || name,
      order: data.order ?? null,
      img: data.img ?? null,
      color: data.color ?? null,
      external: data.external ?? null,
      live: !slug || slugs.includes(slug),
      draft: draft !== null,
      changed,
      current,
      versions,
    };
  });
  entries.sort(
    (a, b) =>
      !!a.slug - !!b.slug ||
      (a.order ?? 999) - (b.order ?? 999) ||
      a.name.localeCompare(b.name),
  );
  return { entries, pictures: pictureList(stored), error };
}
