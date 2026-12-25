import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Marked } from "marked";
import { asset } from "./site";

// Each .md file in this folder becomes a card on the homepage. Files with an
// `external` link in their front matter go straight there; the rest get a page
// at /things/done/<file name>.
const PROJECTS = path.join(process.cwd(), "content", "projects");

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

function readItem(file) {
  const raw = fs.readFileSync(path.join(PROJECTS, file), "utf8");
  const { data, content } = matter(raw);
  return { ...data, slug: file.replace(/\.md$/, ""), body: content };
}

function getItems() {
  return fs
    .readdirSync(PROJECTS)
    .filter((file) => file.endsWith(".md"))
    .map((file) => readItem(file))
    .sort((a, b) => a.order - b.order);
}

export function getCards() {
  return getItems().map(({ slug, title, img, color, external }) => ({
    slug,
    title,
    img,
    color,
    external: external || null,
  }));
}

export const getPages = () => getItems().filter((item) => !item.external);

export function getPage(slug) {
  const { body, ...item } = getPages().find((page) => page.slug === slug);
  return { ...item, html: marked.parse(body) };
}
