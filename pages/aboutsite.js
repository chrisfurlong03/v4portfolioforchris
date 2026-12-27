import Layout from "@/components/layout";

const A = ({ href, children }) => (
  <a className="underline underline-offset-2 text-blue-600" href={href}>
    {children}
  </a>
);

const TREE = `v4portfolioforchris/
├── pages/            ← homepage, experience, contact
├── components/       ← menu, cards, project pages
├── lib/              ← fetches and publishes the content
└── editor/           ← where I write, only on my computer

Vercel Blob
├── experience.json   ← jobs, education, skills
├── projects/         ← "Things I've Done"
├── images/           ← pictures
└── versions/         ← every version I've published`;

export default function AboutSite() {
  return (
    <Layout
      title="Site info | Chris Furlong"
      description="How this portfolio was built."
      path="/aboutsite"
    >
      <div className="max-w-2xl">
        <h1 className="pt-8 font-display text-2xl">
          Portfolio Behind the Scenes:
        </h1>
        <p className="mt-2">
          This is version four of my portfolio. The code is{" "}
          <A href="https://github.com/chrisfurlong03/v4portfolioforchris">
            on GitHub
          </A>
          .
        </p>
        <h2 className="pt-8 font-display text-xl">How this site functions:</h2>
        <p className="mt-2">
          The homepage works like a map. Each project is one text file with its
          title, color and thumbnail at the top and the write-up below. Every
          file becomes a card on the homepage and a page of its own, so adding a
          project means adding a file.
        </p>
        <p className="mt-2">
          The text and pictures are stored separately from the code. Pages check
          for new text about once a minute, so I can publish an update from a small editor on
          my computer without rebuilding the site.
        </p>
        <pre className="mt-4 p-4 bg-gray-100 text-sm overflow-x-auto">
          {TREE}
        </pre>
        <h2 className="pt-8 font-display text-xl">Tools used:</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>
            <A href="https://nextjs.org/">Next.js</A> turns the files into web
            pages.
          </li>
          <li>
            <A href="https://vercel.com/docs/vercel-blob">Vercel Blob</A> stores
            the text, its past versions and the pictures.
          </li>
          <li>
            <A href="https://tailwindcss.com/">Tailwind CSS</A> makes the site
            look pretty.
          </li>
          <li>
            Headings are set in{" "}
            <A href="https://fonts.google.com/specimen/Calistoga">Calistoga</A>,
            and card titles in{" "}
            <A href="https://fonts.google.com/specimen/Trocchi">Trocchi</A>.
          </li>
        </ul>
      </div>
    </Layout>
  );
}
