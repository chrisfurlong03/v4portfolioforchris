// Copies the site's content between the local content/ folder and Vercel Blob.
//   npm run content:pull              Blob -> content/  (replaces local files)
//   npm run content:push              content/ -> Blob  (replaces stored files)
//   npm run content:push -- --remove  also takes projects that are no longer in
//                                     content/ off the site
import fs from "node:fs";
import path from "node:path";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import matter from "gray-matter";

const LOCAL = "content";
// The names of the projects on the site. Keeping this list means the site never
// has to ask Blob to list files, which the free plan limits to 2,000 a month.
const INDEX = "projects.json";

const version = (etag) => (etag || "").replace(/^W\//, "");

// For up to a minute after a file is replaced, its address can still return the
// old text. head() knows the current version, so wait until the two agree.
async function readStored(name) {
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

async function readIndex() {
  try {
    return JSON.parse(await readStored(INDEX));
  } catch (error) {
    if (error instanceof BlobNotFoundError) return [];
    throw error;
  }
}

async function pull() {
  const slugs = await readIndex();
  for (const name of [
    "experience.json",
    ...slugs.map((slug) => `projects/${slug}.md`),
  ]) {
    const text = await readStored(name);
    const target = path.join(LOCAL, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
    console.log(`pulled ${name}`);
  }
}

async function push() {
  const read = (name) => fs.readFileSync(path.join(LOCAL, name), "utf8");
  const upload = async (name, text) => {
    await put(name, text, {
      access: "public",
      allowOverwrite: true,
      contentType: name.endsWith(".json")
        ? "application/json"
        : "text/markdown; charset=utf-8",
    });
    console.log(`pushed ${name}`);
  };

  // Check everything before uploading anything, so a typo can't get halfway.
  const experience = read("experience.json");
  JSON.parse(experience);
  const slugs = fs
    .readdirSync(path.join(LOCAL, "projects"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -3));
  if (!slugs.length) throw new Error(`No projects in ${LOCAL}/projects`);
  const projects = slugs.map((slug) => [slug, read(`projects/${slug}.md`)]);
  for (const [slug, text] of projects)
    if (!matter(text).data.title)
      throw new Error(`projects/${slug}.md needs a title at the top`);

  const missing = (await readIndex()).filter((slug) => !slugs.includes(slug));
  if (missing.length && !process.argv.includes("--remove"))
    throw new Error(
      `On the site but not in ${LOCAL}/: ${missing.join(", ")}. Nothing was pushed.\n` +
        "To take them off the site: npm run content:push -- --remove",
    );

  await upload("experience.json", experience);
  for (const [slug, text] of projects)
    await upload(`projects/${slug}.md`, text);
  // Last, so the site never lists a project that isn't there yet.
  await upload(INDEX, JSON.stringify(slugs));
  for (const slug of missing) console.log(`took ${slug} off the site`);
  console.log("The live site will update within a couple of minutes.");
}

const commands = { pull, push };
const command = commands[process.argv[2]];
if (!command) {
  console.error("Usage: node scripts/content.mjs pull|push");
  process.exit(1);
}
try {
  await command();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
