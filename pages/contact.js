import Layout from "@/components/layout";
import { EMAIL, GITHUB, LINKEDIN } from "@/lib/site";

const linkClass = "underline underline-offset-2 text-blue-600 hover:italic";

export default function Contact() {
  return (
    <Layout
      title="Contact | Chris Furlong"
      description="How to get in touch with Chris Furlong."
      path="/contact"
    >
      <h1 className="pt-8 font-display text-2xl">Contact</h1>
      <p>Chris Furlong</p>
      <p>he/him</p>
      <p>Chicago, IL</p>
      <p>or New Zealand</p>
      <ul className="mt-4">
        <li>
          <a className={linkClass} href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
        </li>
        <li>
          <a className={linkClass} href={LINKEDIN}>
            LinkedIn
          </a>
        </li>
        <li>
          <a className={linkClass} href={GITHUB}>
            GitHub
          </a>
        </li>
      </ul>
    </Layout>
  );
}
