import { REFRESH, getExperience } from "@/lib/content";

export { default } from "@/components/experience-page";

export const getStaticProps = async () => ({
  props: await getExperience(),
  revalidate: REFRESH,
});
