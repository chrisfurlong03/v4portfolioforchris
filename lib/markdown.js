import { Marked } from "marked";
import { asset } from "./site";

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

export const renderMarkdown = (text) => marked.parse(text);
