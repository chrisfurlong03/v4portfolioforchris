// Copies the site's content between the local content/ folder and Vercel Blob.
//   npm run content:pull              Blob -> content/  (drafts are not touched)
//   npm run content:push              publishes every changed file in content/
//   npm run content:push -- --remove  also takes projects that are no longer in
//                                     content/ off the site
// Every published version is archived. See lib/publish.mjs.
import fs from "node:fs";
import path from "node:path";
import {
  EXPERIENCE,
  liveSlugs,
  localSlugs,
  nameOf,
  parse,
  problems,
  publish,
  pull,
  unpublish,
} from "../lib/publish.mjs";

async function push() {
  const slugs = localSlugs();
  if (!slugs.length) throw new Error("No projects in content/projects");

  // Check everything before publishing anything, so a typo can't get halfway.
  const entries = [];
  for (const name of [EXPERIENCE, ...slugs.map(nameOf)]) {
    try {
      const text = fs.readFileSync(path.join("content", name), "utf8");
      const entry = parse(name, text);
      const wrong = await problems(name, entry);
      if (wrong.length) throw new Error(wrong.join(" "));
      entries.push([name, entry]);
    } catch (error) {
      throw new Error(`content/${name}: ${error.message} Nothing was pushed.`);
    }
  }
  const missing = (await liveSlugs()).filter((slug) => !slugs.includes(slug));
  if (missing.length && !process.argv.includes("--remove"))
    throw new Error(
      `On the site but not in content/: ${missing.join(", ")}. Nothing was pushed.\n` +
        "To take them off the site: npm run content:push -- --remove",
    );

  for (const [name, entry] of entries) {
    const changed = await publish(name, entry);
    console.log(`${changed ? "published" : "no change"} ${name}`);
  }
  for (const slug of missing) {
    await unpublish(nameOf(slug));
    console.log(`took ${slug} off the site and kept it as a draft`);
  }
  console.log("The live site will update within a couple of minutes.");
}

const commands = {
  push,
  pull: async () => {
    for (const name of await pull()) console.log(`pulled ${name}`);
  },
};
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
