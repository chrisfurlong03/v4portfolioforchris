import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Marked } from "marked";
import { asset } from "./site";

// The site's words live in a public Vercel Blob store, laid out like this:
//   experience.json   the experience page
//   projects.json     the names of the projects to show
//   projects/*.md     one file per project
// `npm run dev` reads the local content/ folder instead when there is one, so
// edits can be previewed before they are pushed. See scripts/content.mjs.
const STORE = "https://iy8gb7wiyqk2qkaq.public.blob.vercel-storage.com";
const LOCAL = path.join(process.cwd(), "content");
const useLocal = () =>
  process.env.NODE_ENV === "development" && fs.existsSync(LOCAL);

// How often, in seconds, a page checks for new content. If a check fails, the
// page that is already up stays up.
export const REFRESH = 60;

async function readContent(name) {
  if (useLocal()) return fs.readFileSync(path.join(LOCAL, name), "utf8");
  // A plain address, not the Blob SDK: cached reads are free, SDK calls are
  // counted against a monthly limit.
  const res = await fetch(`${STORE}/${name}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Could not read ${name}: HTTP ${res.status}`);
  return res.text();
}

const getSlugs = async () =>
  useLocal()
    ? fs
        .readdirSync(path.join(LOCAL, "projects"))
        .filter((file) => file.endsWith(".md"))
        .map((file) => file.slice(0, -3))
    : JSON.parse(await readContent("projects.json"));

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
async function readItem(slug) {
  const { data, content } = matter(await readContent(`projects/${slug}.md`));
  return { ...data, slug, body: content };
}

async function getItems() {
  const items = await Promise.all((await getSlugs()).map(readItem));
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

// null when there is no such page.
export async function getPage(slug) {
  if (!(await getSlugs()).includes(slug)) return null;
  const { body, ...item } = await readItem(slug);
  return item.external ? null : { ...item, html: marked.parse(body) };
}

export const getExperience = async () =>
  JSON.parse(await readContent("experience.json"));
