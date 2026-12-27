import { useEffect, useState } from "react";
import Cards from "@/components/cards";
import ExperiencePage from "@/components/experience-page";
import Layout from "@/components/layout";
import ProjectPage from "@/components/project-page";
import { renderMarkdown } from "@/lib/markdown";

// Shown inside the editor. It draws whatever the editor sends it with the same
// components as the real site.
export default function Preview() {
  const [shown, setShown] = useState(null);

  useEffect(() => {
    const receive = ({ origin, data }) => {
      if (origin === window.location.origin && data?.type === "preview")
        setShown(data);
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);

  if (!shown) return null;
  const { view, entry, cards } = shown;
  const { data, body = "" } = entry;

  let page;
  if (view === "experience") page = <ExperiencePage {...data} />;
  else if (view === "home")
    page = (
      <Layout title="Preview" noindex>
        <h2 className="pt-8 font-display text-2xl">Things I've Done:</h2>
        <Cards items={cards} />
      </Layout>
    );
  else
    page = (
      <ProjectPage
        page={{
          ...data,
          title: data.title || "Untitled",
          links: (data.links || []).filter(({ label, url }) => label && url),
          html: renderMarkdown(body),
        }}
      />
    );

  // Links would leave the preview, so they do nothing here.
  const ignoreLinks = (event) => {
    if (event.target.closest("a")) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  return <div onClickCapture={ignoreLinks}>{page}</div>;
}
