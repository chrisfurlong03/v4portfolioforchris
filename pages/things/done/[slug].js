import Layout from "@/components/layout";
import { REFRESH, getPage, getPages } from "@/lib/content";

export default function ThingDone({ page }) {
  const { slug, title, summary, meta, color, links = [], html } = page;
  return (
    <Layout
      title={`${title} | Chris Furlong`}
      description={summary}
      path={`/things/done/${slug}`}
    >
      <article
        className="mt-8 md:pl-10 md:max-w-xl xl:max-w-2xl"
        style={{ "--accent": color }}
      >
        <h1 className="font-display text-4xl">{title}</h1>
        <p className="font-serif text-gray-600 mt-2 italic">{summary}</p>
        {meta && <p className="mt-3 text-sm text-gray-600">{meta}</p>}
        {links.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-x-5">
            {links.map(({ label, url }) => (
              <a
                key={url}
                href={url}
                className="underline underline-offset-2 text-blue-600 hover:italic"
              >
                {label}
                {url.startsWith("http") && " ↗"}
              </a>
            ))}
          </p>
        )}
        <div className="post" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </Layout>
  );
}

export const getStaticPaths = async () => ({
  paths: (await getPages()).map(({ slug }) => ({ params: { slug } })),
  // Projects added after the build get their page on the first visit.
  fallback: "blocking",
});

export async function getStaticProps({ params }) {
  const page = await getPage(params.slug);
  return page
    ? { props: { page }, revalidate: REFRESH }
    : { notFound: true, revalidate: REFRESH };
}
