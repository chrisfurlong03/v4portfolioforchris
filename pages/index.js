import Layout from "@/components/layout";
import Cards from "@/components/cards";
import { getCards } from "@/lib/content";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";

const linkClass = "underline underline-offset-2 text-blue-600 hover:italic";

export default function Home({ projects, earlier }) {
  return (
    <Layout
      title="Chris Furlong"
      description="Chris Furlong studies computer science and environmental science at the University of Chicago and builds machine learning tools for weather and climate."
    >
      <h1 className="sr-only">Chris Furlong's portfolio</h1>
      <div className="max-w-2xl pt-5">
        <p>
          I study computer science and environmental science at the University of
          Chicago. Right now I'm a research assistant at Project Cirrus, where I
          build models that detect the start of the rainy season in Ethiopia.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-5">
          <a className={linkClass} href={GITHUB}>
            GitHub
          </a>
          <a className={linkClass} href={LINKEDIN}>
            LinkedIn
          </a>
          <a className={linkClass} href={`mailto:${EMAIL}`}>
            Email
          </a>
        </p>
      </div>
      <h2 className="pt-8 font-display text-2xl">Things I've Done:</h2>
      <Cards items={projects} />
      <h2 className="pt-8 font-display text-2xl">Earlier:</h2>
      <Cards items={earlier} />
    </Layout>
  );
}

export const getStaticProps = () => ({
  props: { projects: getCards("projects"), earlier: getCards("earlier") },
});
