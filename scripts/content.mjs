// Copies the site's content between the local content/ folder and Vercel Blob.
//   npm run content:pull   Blob -> content/   (replaces local files)
//   npm run content:push   content/ -> Blob   (replaces stored files)
// Neither one deletes anything.
import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { listStored, readStored } from "../lib/store.mjs";

const LOCAL = "content";
const isContent = (name) =>
  name === "experience.json" || /^projects\/[^/]+\.md$/.test(name);

const stored = async () => (await listStored()).filter(isContent);

async function pull() {
  for (const name of await stored()) {
    const target = path.join(LOCAL, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, await readStored(name));
    console.log(`pulled ${name}`);
  }
}

async function push() {
  const names = fs
    .readdirSync(LOCAL, { recursive: true })
    .map((name) => name.split(path.sep).join("/"))
    .filter(isContent);
  // Catch a typo here instead of in the next build.
  if (names.includes("experience.json"))
    JSON.parse(fs.readFileSync(path.join(LOCAL, "experience.json"), "utf8"));
  for (const name of names) {
    await put(name, fs.readFileSync(path.join(LOCAL, name)), {
      access: "public",
      allowOverwrite: true,
      contentType: name.endsWith(".json")
        ? "application/json"
        : "text/markdown; charset=utf-8",
    });
    console.log(`pushed ${name}`);
  }
  for (const name of await stored())
    if (!names.includes(name))
      console.log(`${name} is still in Blob but not in ${LOCAL}/`);
}

const commands = { pull, push };
const command = commands[process.argv[2]];
if (!command) {
  console.error("Usage: node scripts/content.mjs pull|push");
  process.exit(1);
}
await command();
