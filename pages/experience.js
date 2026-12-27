import Layout from "@/components/layout";
import { REFRESH, getExperience } from "@/lib/content";

const Heading = ({ children }) => (
  <h2 className="pt-8 font-display text-2xl">{children}</h2>
);

const Entry = ({ title, place, dates, color = "#e5e7eb", points = [] }) => (
  <section className="mt-4 pl-4 border-l-8" style={{ borderColor: color }}>
    <h3 className="font-serif text-lg">{title}</h3>
    <p>{place}</p>
    <p className="text-gray-600 italic">{dates}</p>
    {points.length > 0 && (
      <ul className="list-disc pl-5 mt-2 space-y-1">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    )}
  </section>
);

export default function Experience({ jobs, education, skills, more }) {
  return (
    <Layout
      title="Experience | Chris Furlong"
      description="Chris Furlong's education, research and work experience, and skills."
      path="/experience"
    >
      <h1 className="sr-only">Experience</h1>
      <div className="max-w-3xl">
        <Heading>Work:</Heading>
        {jobs.map((job) => (
          <Entry key={job.place} {...job} />
        ))}
        <Heading>Education:</Heading>
        {education.map((degree) => (
          <Entry key={degree.title} {...degree} />
        ))}
        <Heading>Skills:</Heading>
        <dl className="mt-2">
          {skills.map(({ name, list }) => (
            <div key={name} className="mt-2">
              <dt className="font-serif">{name}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
        <Heading>Also:</Heading>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {more.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </Layout>
  );
}

export const getStaticProps = async () => ({
  props: await getExperience(),
  revalidate: REFRESH,
});
