# v4portfolioforchris

My portfolio site. Next.js and Tailwind CSS.

## Run it

```bash
npm install
npm run dev
```

To check the finished site, run `npm run build`, then `npm run preview`.

## Edit the content

The project write-ups, the experience page and the pictures are stored in Vercel
Blob, not in this repository. To change them, run `npm run dev` and open
<http://localhost:3000/edit>.

- **Save draft** keeps your work in `content/drafts/` on this computer only.
- **Publish** updates the live site within a couple of minutes, with no redeploy.
- **Versions** lists everything published before. To go back to an old version,
  choose "Edit this version" and publish it.
- **Take off site** hides a project and keeps it as a draft.

The editor only exists in `npm run dev`, never on the live site. It needs
`BLOB_READ_WRITE_TOKEN` in `.env.local`; building the site doesn't.

Add pictures with the upload buttons in the editor. A new one waits in
`content/drafts/images/` and goes online when you publish something that uses it.
In the text it is always `/images/<name>`. Pictures are never replaced, so old
versions keep looking right: a new picture whose name is taken gets a number.
`images/index.json` in Blob lists them all.

### Versions

Every published version is kept in Blob as `versions/projects/<name>_<date>.md`,
with the date and time in UTC so the names sort in order.
`versions/index.json` lists them all, newest first, and `current` is the `id` of
the one on the site, or `null` if it was taken down.

The store is public. Anyone who knows an address can read what is there, and that
includes old versions. Drafts are never uploaded.

### Without the editor

`content/` is a copy of what is on the site, which git ignores.

```bash
npm run content:pull   # download the live text into content/
npm run content:push   # publish every changed file in content/
```

If you delete a project's file, `npm run content:push -- --remove` takes it off
the site. Don't add, change or remove files in the Vercel dashboard, because that
skips `projects.json` (the list of projects to show) and the lists of versions and
pictures.

## Project files

The editor writes these for you. Each project is a Markdown file, and its name is
the address, so `my-project.md` is at `/things/done/my-project`.

```md
---
order: 4
title: My Project
summary: One sentence, shown under the title.
meta: Where, when, tools
img: /images/thumb-my-project.png
color: "#bae6fd"
links:
  - label: Code on GitHub
    url: https://github.com/...
---

Write-up goes here.

![Describe the picture](/images/picture.jpg "Caption shown under it")
```

For a card that goes straight to another site, set `external: https://...`
and leave the write-up empty. Jobs, education and skills are in
`experience.json`.

## Archived projects

`archive/` holds projects that are not shown on the site. Its README explains how
to bring one back.

## Publish

The site is hosted on Vercel, which builds it with its default Next.js
settings. Pushing to `main` updates the live site, and every other branch gets
its own preview link.

`vercel.json` redirects two page addresses from the old site, and
`next.config.mjs` sends the old project addresses to the homepage.
