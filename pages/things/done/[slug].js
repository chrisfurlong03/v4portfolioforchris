import { REFRESH, getPage, getPages } from "@/lib/content";

export { default } from "@/components/project-page";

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
