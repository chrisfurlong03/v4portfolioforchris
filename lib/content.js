import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Marked } from "marked";
import { asset } from "./site";
import { listStored, readStored } from "./store.mjs";

// The site's words live in a Vercel Blob store, laid out like this:
//   experience.json   the experience page
//   projects/*.md     one file per project
// Builds always read the store. `npm run dev` reads the local content/ folder
// instead when there is one, so edits can be previewed before they are pushed.
// See scripts/content.mjs for copying files between the two.
const LOCAL = path.join(process.cwd(), "content");
const useLocal = () =>
  process.env.NODE_ENV === "development" && fs.existsSync(LOCAL);

const readContent = async (name) =>
  useLocal()
    ? fs.readFileSync(path.join(LOCAL, name), "utf8")
    : readStored(name);

async function listProjects() {
  const names = useLocal()
    ? fs.readdirSync(path.join(LOCAL, "projects")).map((f) => `projects/${f}`)
    : await listStored();
  const projects = names.filter((name) =>
    /^projects\/[^/]+\.md$/.test(name),
  );
  // Stop the build rather than publish an empty homepage.
  if (!projects.length) throw new Error("No projects found in the content");
  return projects;
}

const escapeAttr = (s = "") =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const marked = new Marked({
  renderer: {
    // ![alt text](/images/file.png "Caption")
    image({ href, title, text }) {
      const caption = title ? `<figcaption>${title}</figcaption>` : "";
      return `<figure class="captioned"><img src="${escapeAttr(
        asset(href),
      )}" alt="${escapeAttr(text)}" loading="lazy">${caption}</figure>`;
    },
    // A picture on its own line shouldn't be wrapped in <p>.
    paragraph({ tokens }) {
      const html = this.parser.parseInline(tokens);
      const onlyImage = tokens.length === 1 && tokens[0].type === "image";
      return onlyImage ? html : `<p>${html}</p>\n`;
    },
  },
});

// Each project becomes a card on the homepage. Files with an `external` link in
// their front matter go straight there; the rest get a page at
// /things/done/<file name>.
async function readItem(name) {
  const { data, content } = matter(await readContent(name));
  return { ...data, slug: path.basename(name, ".md"), body: content };
}

async function getItems() {
  const items = await Promise.all((await listProjects()).map(readItem));
  return items.sort((a, b) => a.order - b.order);
}

export async function getCards() {
  return (await getItems()).map(({ slug, title, img, color, external }) => ({
    slug,
    title,
    img,
    color,
    external: external || null,
  }));
}

export const getPages = async () =>
  (await getItems()).filter((item) => !item.external);

export async function getPage(slug) {
  const { body, ...item } = (await getPages()).find(
    (page) => page.slug === slug,
  );
  return { ...item, html: marked.parse(body) };
}

export const getExperience = async () =>
  JSON.parse(await readContent("experience.json"));
