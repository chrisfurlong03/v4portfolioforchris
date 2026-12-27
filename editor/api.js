import {
  discardDraft,
  overview,
  problems,
  publish,
  readEntry,
  readVersion,
  saveDraft,
  unpublish,
} from "@/lib/publish.mjs";
import { isAllowed } from "./guard";

async function change({ action, name, entry, isNew }) {
  if (isNew && ["save", "publish"].includes(action)) {
    const { entries } = await overview();
    if (entries.some((existing) => existing.name === name))
      throw new Error("Another project already uses that address.");
  }
  switch (action) {
    case "save":
      saveDraft(name, entry);
      return {};
    case "discard":
      discardDraft(name);
      return {};
    case "unpublish":
      await unpublish(name);
      return {};
    case "publish": {
      const wrong = await problems(name, entry);
      if (wrong.length) return { problems: wrong };
      return { changed: await publish(name, entry) };
    }
    default:
      throw new Error("Unknown action");
  }
}

export default async function handler(req, res) {
  if (!isAllowed(req))
    return res.status(403).json({ error: "Only available on this computer" });
  try {
    if (req.method === "POST") return res.json(await change(req.body));
    const { name, version } = req.query;
    if (version) return res.json(await readVersion(name, version));
    if (name) return res.json(await readEntry(name));
    return res.json(await overview());
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}
