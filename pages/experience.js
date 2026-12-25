import Layout from "@/components/layout";

const EDUCATION = [
  {
    title: "M.S. in Computer Science",
    place: "The University of Chicago",
    dates: "expected December 2027",
  },
  {
    title:
      "B.S. in Computer Science (Machine Learning specialization) and B.S. in Environmental Science",
    place: "The University of Chicago",
    dates: "expected June 2027",
  },
];

const JOBS = [
  {
    title: "Research Assistant",
    place: "Project Cirrus, Human-Centered Weather Forecasts · Chicago, IL",
    dates: "December 2025 – Present",
    color: "#bae6fd",
    points: [
      "Developed calibrated rainy-season onset models from CHIRPS rainfall and AIFS ensemble forecasts, evaluated across 345 Ethiopian districts (2000–2024) with leave-one-year-out cross-validation.",
      "Built a six-source geospatial pipeline that produces district-level onset classifications, maps and real-time diagnostics for an AI forecasting pilot program with 60,000+ farmers.",
      "Made interactive rainfall-regime clustering and seasonal-mask tools for the Ethiopian Meteorological Institute using time-series K-means and Gaussian mixture models.",
      "Implemented partially parallelized Soft-DTW K-means using JAX/Metal.",
    ],
  },
  {
    title: "Field Intern",
    place: "Cascade Forest Conservancy · Vancouver, WA",
    dates: "July 2025 – September 2025",
    color: "#bbf7d0",
    points: [
      "Automated survey scoring with ArcGIS Survey123, and cleaned and analyzed old-growth forest survey data.",
      "Ran habitat surveys with citizen scientists.",
    ],
  },
  {
    title: "Research Software Engineer",
    place: "Argonne National Laboratory · Lemont, IL",
    dates: "June 2024 – August 2024",
    color: "#fde68a",
    points: [
      "Built a Next.js/Flask application that brings together atmospheric data acquisition, E3SM Land Model input preparation and analysis of model results.",
      "Automated the ingestion of NASA POWER and AmeriFlux data and its conversion to model-ready NetCDF files, using Python, R and containers.",
    ],
  },
];

const SKILLS = [
  ["Languages", "Python, R, SQL, C, JavaScript, TypeScript"],
  [
    "Data science & ML",
    "pandas, NumPy, scikit-learn, tslearn, xarray, GeoPandas, Matplotlib",
  ],
  ["Tools", "Git, Docker, Slurm, Google Cloud Platform, marimo"],
];

const MORE = [
  "Resident Assistant, UChicago Housing & Residence Life: supported a community of 108 students.",
  "Events Director, UChicago neXus Dance Collective: coordinated workshops and outreach.",
  "New Zealand COVID-19 Response Recognition Award, 2023.",
];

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

export default function Experience() {
  return (
    <Layout
      title="Experience | Chris Furlong"
      description="Chris Furlong's education, research and work experience, and skills."
      path="/experience"
    >
      <h1 className="sr-only">Experience</h1>
      <div className="max-w-3xl">
        <Heading>Work:</Heading>
        {JOBS.map((job) => (
          <Entry key={job.place} {...job} />
        ))}
        <Heading>Education:</Heading>
        {EDUCATION.map((degree) => (
          <Entry key={degree.title} {...degree} />
        ))}
        <Heading>Skills:</Heading>
        <dl className="mt-2">
          {SKILLS.map(([name, list]) => (
            <div key={name} className="mt-2">
              <dt className="font-serif">{name}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
        <Heading>Also:</Heading>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          {MORE.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </Layout>
  );
}
