import { addPicture, readDraftPicture } from "@/lib/publish.mjs";
import { STORE } from "@/lib/site";
import { isAllowed } from "./guard";

// GET shows a picture: the one waiting in content/drafts/images/, else the one
// in Blob. POST adds a new one. `npm run dev` sends /images/* here.
export default async function handler(req, res) {
  const { name = "" } = req.query;
  if (req.method === "GET") {
    const draft = isAllowed(req) && readDraftPicture(name);
    if (!draft)
      return res.redirect(307, `${STORE}/images/${encodeURIComponent(name)}`);
    res.setHeader("Content-Type", draft.type);
    res.setHeader("Cache-Control", "no-store");
    // An SVG can contain scripts; don't run them if it is opened by itself.
    res.setHeader("Content-Security-Policy", "sandbox");
    return res.send(draft.bytes);
  }
  if (req.method !== "POST" || !isAllowed(req))
    return res.status(403).json({ error: "Only available on this computer" });
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return res.json({ path: await addPicture(name, Buffer.concat(chunks)) });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}
