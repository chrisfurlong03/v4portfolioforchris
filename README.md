# v4portfolioforchris

My portfolio site. Next.js and Tailwind CSS.

## Run it

```bash
npm install
npm run dev
```

To check the finished site, run `npm run build`, then `npm run preview`.

## Edit the content

The project write-ups and the experience page are stored in Vercel Blob, not in
this repository. To change them, work on a local copy in `content/`, which git
ignores:

```bash
npm run content:pull   # download into content/, replacing local files
npm run dev            # shows content/ while you edit; refresh to see changes
npm run content:push   # upload content/, replacing the stored files
```

The live site updates by itself within a couple of minutes; there is no need to
redeploy. Each page checks for new content at most once a minute, when someone
visits, and that visitor may still see the old version. Refresh to see the new one.

To take a project off the site, delete its file from `content/projects/` and run
`npm run content:push -- --remove`. Its file stays in the store, unlisted, until
you delete it in the Vercel dashboard. Add and remove projects with these
commands, not in the dashboard, because they also update `projects.json`, the
list of projects to show. Blob keeps no old versions.

Pulling and pushing need `BLOB_READ_WRITE_TOKEN` in `.env.local`. Building the
site doesn't. The store is public, so don't put private drafts in it. Its address
is at the top of `lib/content.js`.

## Add a project

Add a Markdown file to `content/projects/`, then push it as above. The file
name becomes the address, so `my-project.md` is at `/things/done/my-project`.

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
`content/experience.json`.

## Archived projects

`archive/` holds projects that are not shown on the site. Its README explains how
to bring one back.

## Publish

The site is hosted on Vercel, which builds it with its default Next.js
settings. Pushing to `main` updates the live site, and every other branch gets
its own preview link.

`vercel.json` redirects two page addresses from the old site, and
`next.config.mjs` sends the old project addresses to the homepage.
