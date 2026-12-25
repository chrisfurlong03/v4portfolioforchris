# v4portfolioforchris

My portfolio site. Next.js and Tailwind CSS, exported as plain HTML.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `out/`.

## Add a project

Add a Markdown file to `content/projects/`. The file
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
and leave the write-up empty. Jobs, education and skills are at the top of
`pages/experience.js`.

## Archived projects

`archive/` holds projects that are not shown on the site. Its README explains how
to bring one back.

## Publish

The site is hosted on Vercel, which builds it with its default Next.js
settings. Pushing to `main` updates the live site, and every other branch gets
its own preview link.

`vercel.json` redirects two page addresses from the old site. The old project
addresses go to the homepage, using the small files in `public/things/done/`.
